import { NextRequest, NextResponse } from "next/server";
import { APP_CONFIG } from "@/lib/appConfig";
import { getDemoChapterLesson } from "@/lib/demoData";
import { callGeminiStructured, InlineImageInput } from "@/lib/gemini";
import { buildExtractionPrompt, buildLessonPrompt } from "@/lib/prompts";
import {
  ChapterLesson,
  EXTRACTED_CHAPTER_JSON_SCHEMA,
  ExtractedChapter,
  ExplanationLanguage,
  GradeLevel,
  LESSON_JSON_SCHEMA,
  SubjectLanguage,
} from "@/lib/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getUserQuotaStatus, recordUsageEvent } from "@/lib/usageLimits";

interface AnalyzeChapterRequestBody {
  images?: InlineImageInput[];
  subjectLanguage?: SubjectLanguage;
  gradeLevel?: GradeLevel;
  explanationLanguage?: ExplanationLanguage;
  useDemo?: boolean;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AnalyzeChapterRequestBody;
    const subjectLanguage: SubjectLanguage =
      body.subjectLanguage === "german" ? "german" : "french";
    const gradeLevel: GradeLevel =
      body.gradeLevel === 6 || body.gradeLevel === 7 || body.gradeLevel === 8
        ? body.gradeLevel
        : 7;
    const explanationLanguage: ExplanationLanguage =
      body.explanationLanguage === "hinglish" ? "hinglish" : "english";
    const images = Array.isArray(body.images) ? body.images.slice(0, 5) : [];

    // Allow instant testing via Demo Mode or when GEMINI_API_KEY is not configured yet
    if (body.useDemo || !process.env.GEMINI_API_KEY?.trim()) {
      const demo = getDemoChapterLesson(subjectLanguage, explanationLanguage);
      return NextResponse.json({
        lesson: {
          ...demo,
          id: `demo-${subjectLanguage}-${Date.now()}`,
          createdAt: new Date().toISOString(),
          gradeLevel,
        },
        mode: body.useDemo ? "demo" : "demo_fallback_no_api_key",
      });
    }

    if (images.length === 0) {
      return NextResponse.json(
        { error: "Please upload 1 to 5 textbook page photos." },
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
              "Please sign in first to scan your textbook chapter (or try the free Sample Chapter without signing in).",
          },
          { status: 401 }
        );
      }

      userId = user.id;
      const quota = await getUserQuotaStatus(supabase, userId);
      if (!quota.canScan) {
        const upgradeHint = APP_CONFIG.paymentsEnabled
          ? "Visit Exam Passes to upgrade."
          : "Free beta monthly limit reached; resets on a rolling 30-day window.";
        return NextResponse.json(
          {
            error: `Scan limit reached (${quota.scansUsed}/${quota.scansLimit} chapters used in the last 30 days). ${upgradeHint}`,
            quota,
          },
          { status: 429 }
        );
      }
    }

    // Step 1: Grounded verbatim extraction from textbook images
    const extracted = await callGeminiStructured<ExtractedChapter>({
      prompt: buildExtractionPrompt(gradeLevel, subjectLanguage),
      images,
      responseSchema: EXTRACTED_CHAPTER_JSON_SCHEMA,
      temperature: 0.1,
    });

    // Step 2: Generate CBSE Class 6-8 structured lesson + Section A-D exam practice
    const generatedLesson = await callGeminiStructured<
      Omit<
        ChapterLesson,
        | "id"
        | "createdAt"
        | "subjectLanguage"
        | "gradeLevel"
        | "explanationLanguage"
      >
    >({
      prompt: buildLessonPrompt(
        extracted,
        gradeLevel,
        subjectLanguage,
        explanationLanguage
      ),
      responseSchema: LESSON_JSON_SCHEMA,
      temperature: 0.25,
    });

    let lesson: ChapterLesson = {
      id: `ch-${subjectLanguage}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      subjectLanguage,
      gradeLevel,
      explanationLanguage,
      ...generatedLesson,
    };

    let updatedQuota = null;

    // Save extracted structured study lesson to Supabase (raw photos are NOT stored)
    if (supabase && userId) {
      const { data: inserted } = await supabase
        .from("chapters")
        .insert({
          user_id: userId,
          subject_language: subjectLanguage,
          grade_level: gradeLevel,
          explanation_language: explanationLanguage,
          chapter_title: lesson.chapterTitle,
          extracted_json: extracted,
          lesson_json: lesson,
        })
        .select("id, created_at")
        .single();

      if (inserted) {
        lesson = {
          ...lesson,
          id: inserted.id,
          createdAt: inserted.created_at,
        };
      }

      await recordUsageEvent(supabase, userId, "chapter_scan");
      updatedQuota = await getUserQuotaStatus(supabase, userId);
    }

    return NextResponse.json({
      lesson,
      extracted,
      quota: updatedQuota,
      mode: "live_gemini",
    });
  } catch (error) {
    console.error("analyze-chapter error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to analyze chapter.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
