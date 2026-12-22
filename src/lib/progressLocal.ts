import { extractErrorTags, PracticeAttemptRecord } from "./progressUtils";
import { ChapterLesson, NotebookGradeResult } from "./schemas";

const ATTEMPTS_STORAGE_KEY = "cbse_lang_attempts_v1";

export function readLocalAttempts(): PracticeAttemptRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PracticeAttemptRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalAttempt(params: {
  lesson: ChapterLesson;
  mode: "typed" | "notebook_photo" | "demo";
  result: NotebookGradeResult;
}) {
  if (typeof window === "undefined") return;
  const { lesson, mode, result } = params;
  const record: PracticeAttemptRecord = {
    id: `att-${Date.now()}`,
    chapterId: lesson.id,
    chapterTitle: lesson.chapterTitle,
    subjectLanguage: lesson.subjectLanguage || "french",
    gradeLevel: lesson.gradeLevel,
    mode,
    score: result.score,
    maxScore: result.maxScore,
    overallVerdict: result.overallVerdict,
    nextStepTip: result.nextStepTip,
    errorTags: extractErrorTags(result),
    createdAt: new Date().toISOString(),
  };

  try {
    const existing = readLocalAttempts();
    const next = [record, ...existing].slice(0, 30);
    localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLocalAttempts() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ATTEMPTS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
