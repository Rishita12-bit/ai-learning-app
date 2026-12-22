import { NextRequest, NextResponse } from "next/server";
import { APP_CONFIG } from "@/lib/appConfig";
import { getDemoNotebookGrade } from "@/lib/demoData";
import { callGeminiStructured, InlineImageInput } from "@/lib/gemini";
import { buildNotebookGradePrompt } from "@/lib/prompts";
import {
  ExplanationLanguage,
  GradeLevel,
  NOTEBOOK_GRADE_JSON_SCHEMA,
  NotebookGradeResult,
  SubjectLanguage,
} from "@/lib/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getUserQuotaStatus, recordUsageEvent } from "@/lib/usageLimits";

interface GradeNotebookRequestBody {
  chapterId?: string;
  subjectLanguage?: SubjectLanguage;
  gradeLevel?: GradeLevel;
  explanationLanguage?: ExplanationLanguage;
  questionsContext?: Array<{ prompt: string; modelAnswer: string }>;
  typedAnswersText?: string;
  notebookImage?: InlineImageInput;
  useDemo?: boolean;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GradeNotebookRequestBody;
    const subjectLanguage: SubjectLanguage =
      body.subjectLanguage === "german" ? "german" : "french";
    const gradeLevel: GradeLevel =
      body.gradeLevel === 6 || body.gradeLevel === 7 || body.gradeLevel === 8
        ? body.gradeLevel
        : 7;
    const explanationLanguage: ExplanationLanguage =
      body.explanationLanguage === "hinglish" ? "hinglish" : "english";
    const questionsContext = Array.isArray(body.questionsContext)
      ? body.questionsContext
      : [];

    if (body.useDemo || !process.env.GEMINI_API_KEY?.trim()) {
      return NextResponse.json({
        result: getDemoNotebookGrade(subjectLanguage, explanationLanguage),
        mode: body.useDemo ? "demo" : "demo_fallback_no_api_key",
      });
    }

    if (!body.typedAnswersText?.trim() && !body.notebookImage) {
      return NextResponse.json(
        {
          error:
            "Please either type your answers or upload a photo of your written notebook.",
        },
        { status: 400 }
      );
    }

    // Enforce Auth + 30-day usage limits whenever Supabase is configured
    const cloudEnabled = isSupabaseConfigured();
    const supabase = cloudEnabled ? await createServerSupabaseClient() : null;
    let userId: string | null = null;

    if (cloudEnabled && supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return NextResponse.json(
          {
            error:
              "Please sign in to use live AI grading (or click 'Preview Sample Grading' for the demo).",
          },
          { status: 401 }
        );
      }

      userId = user.id;
      const quota = await getUserQuotaStatus(supabase, userId);
      if (!quota.canGrade) {
        const upgradeHint = APP_CONFIG.paymentsEnabled
          ? "Visit Exam Passes to upgrade."
          : "Free beta monthly limit reached; resets on a rolling 30-day window.";
        return NextResponse.json(
          {
            error: `Checking limit reached (${quota.checksUsed}/${quota.checksLimit} checks used in the last 30 days). ${upgradeHint}`,
            quota,
          },
          { status: 429 }
        );
      }
    }

    const result = await callGeminiStructured<NotebookGradeResult>({
      prompt: buildNotebookGradePrompt({
        subjectLanguage,
        gradeLevel,
        explanationLanguage,
        questionsContext,
        typedAnswersText: body.typedAnswersText,
      }),
      images: body.notebookImage ? [body.notebookImage] : [],
      responseSchema: NOTEBOOK_GRADE_JSON_SCHEMA,
      temperature: 0.1,
    });

    let updatedQuota = null;

    if (supabase && userId) {
      if (body.chapterId && UUID_REGEX.test(body.chapterId)) {
        await supabase.from("practice_attempts").insert({
          user_id: userId,
          chapter_id: body.chapterId,
          mode: body.notebookImage ? "notebook_photo" : "typed",
          score: result.score,
          max_score: result.maxScore,
          grade_feedback_json: result,
        });
      }

      await recordUsageEvent(supabase, userId, "notebook_grade");
      updatedQuota = await getUserQuotaStatus(supabase, userId);
    }

    return NextResponse.json({
      result,
      quota: updatedQuota,
      mode: "live_gemini",
    });
  } catch (error) {
    console.error("grade-notebook error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to grade answers.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
