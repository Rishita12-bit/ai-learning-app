import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  computeProgressSummary,
  extractErrorTags,
  PracticeAttemptRecord,
} from "@/lib/progressUtils";
import { NotebookGradeResult, SubjectLanguage } from "@/lib/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  await cookies();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      cloudEnabled: false,
      authenticated: false,
      summary: null,
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      cloudEnabled: false,
      authenticated: false,
      summary: null,
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({
      cloudEnabled: true,
      authenticated: false,
      summary: null,
    });
  }

  const [chaptersRes, attemptsRes] = await Promise.all([
    supabase
      .from("chapters")
      .select("id, chapter_title, subject_language, grade_level, created_at")
      .eq("user_id", user.id),
    supabase
      .from("practice_attempts")
      .select("id, chapter_id, mode, score, max_score, grade_feedback_json, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  if (chaptersRes.error) {
    return NextResponse.json(
      { error: chaptersRes.error.message },
      { status: 500 }
    );
  }
  if (attemptsRes.error) {
    return NextResponse.json(
      { error: attemptsRes.error.message },
      { status: 500 }
    );
  }

  const chapterMap = new Map<
    string,
    { title: string; subjectLanguage: SubjectLanguage; gradeLevel: number }
  >();
  for (const ch of chaptersRes.data || []) {
    chapterMap.set(ch.id, {
      title: ch.chapter_title,
      subjectLanguage:
        ch.subject_language === "german" ? "german" : "french",
      gradeLevel: ch.grade_level,
    });
  }

  const mappedAttempts: PracticeAttemptRecord[] = (attemptsRes.data || []).map(
    (row) => {
      const chInfo = chapterMap.get(row.chapter_id);
      const feedback = row.grade_feedback_json as NotebookGradeResult;
      return {
        id: row.id,
        chapterId: row.chapter_id,
        chapterTitle: chInfo?.title || "Saved Chapter",
        subjectLanguage: chInfo?.subjectLanguage || "french",
        gradeLevel: chInfo?.gradeLevel || 7,
        mode:
          row.mode === "notebook_photo" ? "notebook_photo" : "typed",
        score: Number(row.score),
        maxScore: Number(row.max_score),
        overallVerdict: feedback?.overallVerdict || "",
        nextStepTip: feedback?.nextStepTip || "",
        errorTags: extractErrorTags(feedback),
        createdAt: row.created_at,
      };
    }
  );

  const summary = computeProgressSummary(
    (chaptersRes.data || []).map((c) => ({
      subjectLanguage: c.subject_language === "german" ? "german" : "french",
    })),
    mappedAttempts
  );

  return NextResponse.json({
    cloudEnabled: true,
    authenticated: true,
    userEmail: user.email ?? null,
    summary,
  });
}
