import { ErrorTag, NotebookGradeResult, SubjectLanguage } from "./schemas";

export interface PracticeAttemptRecord {
  id: string;
  chapterId: string;
  chapterTitle: string;
  subjectLanguage: SubjectLanguage;
  gradeLevel: number;
  mode: "typed" | "notebook_photo" | "demo";
  score: number;
  maxScore: number;
  overallVerdict: string;
  nextStepTip: string;
  errorTags: ErrorTag[];
  createdAt: string;
}

export interface WeakSpotStat {
  tag: string;
  label: string;
  count: number;
  tip: string;
}

export interface ProgressSummary {
  totalChapters: number;
  totalAttempts: number;
  averagePercent: number;
  frenchChapters: number;
  germanChapters: number;
  weakSpots: WeakSpotStat[];
  recentAttempts: PracticeAttemptRecord[];
}

const TAG_META: Record<string, { label: string; tip: string }> = {
  accent_or_umlaut: {
    label: "Accents & Umlauts (é/è/ç, ä/ö/ü/ß)",
    tip: "Practice writing words with exact accents/umlauts—CBSE deducts 0.5 marks per missing mark.",
  },
  accent: {
    label: "French Accents (é/è/ê/ç)",
    tip: "Review accent placement on common words like école, français, déjà, à.",
  },
  noun_capitalization: {
    label: "German Noun Capitalization",
    tip: "Remind your child: EVERY noun in German (Tisch, Schule, Apfel) starts with a capital letter.",
  },
  gender_or_case: {
    label: "Gender & Cases (le/la, der/die/das/den)",
    tip: "Revise noun genders together with articles (e.g. der Apfel -> den Apfel in Akkusativ).",
  },
  gender_agreement: {
    label: "Gender & Number Agreement",
    tip: "Check whether nouns are masculine/feminine or plural before picking articles/adjectives.",
  },
  verb_conjugation: {
    label: "Verb Conjugations",
    tip: "Spend 5 minutes drilling irregular verbs (prendre, être, avoir, essen, möchten).",
  },
  word_order: {
    label: "Sentence Word Order (V2 Rule)",
    tip: "In German statements, always keep the conjugated verb in the 2nd position.",
  },
  grammar_rule: {
    label: "Core Grammar Rules (e.g., ne...pas)",
    tip: "Watch CBSE exam traps like 'ne...pas -> de' and stem-changing verbs.",
  },
  spelling: {
    label: "Spelling Accuracy",
    tip: "Do a quick 5-word notebook dictation before the exam.",
  },
  vocabulary: {
    label: "Chapter Vocabulary",
    tip: "Re-read the chapter's word breakdown cards with audio enabled.",
  },
  incomplete: {
    label: "Incomplete Answers",
    tip: "Encourage writing full sentences where CBSE questions ask for complete answers.",
  },
};

export function extractErrorTags(grade: NotebookGradeResult): ErrorTag[] {
  const tags: ErrorTag[] = [];
  for (const item of grade.itemGrades || []) {
    for (const tag of item.errorTags || []) {
      tags.push(tag);
    }
  }
  return tags;
}

export function computeProgressSummary(
  chapters: Array<{ subjectLanguage?: SubjectLanguage }>,
  attempts: PracticeAttemptRecord[]
): ProgressSummary {
  const totalChapters = chapters.length;
  const frenchChapters = chapters.filter(
    (c) => (c.subjectLanguage || "french") === "french"
  ).length;
  const germanChapters = chapters.filter(
    (c) => c.subjectLanguage === "german"
  ).length;

  const totalAttempts = attempts.length;
  let scoreSum = 0;
  let maxSum = 0;
  const tagCounts: Record<string, number> = {};

  for (const attempt of attempts) {
    scoreSum += Number(attempt.score) || 0;
    maxSum += Number(attempt.maxScore) || 0;
    for (const tag of attempt.errorTags) {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    }
  }

  const averagePercent =
    maxSum > 0 ? Math.round((scoreSum / maxSum) * 100) : 0;

  const weakSpots: WeakSpotStat[] = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag, count]) => {
      const meta = TAG_META[tag] || {
        label: tag.replaceAll("_", " "),
        tip: "Review this topic in the chapter's Grammar Made Simple section.",
      };
      return {
        tag,
        label: meta.label,
        count,
        tip: meta.tip,
      };
    });

  const sortedRecent = [...attempts]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 15);

  return {
    totalChapters,
    totalAttempts,
    averagePercent,
    frenchChapters,
    germanChapters,
    weakSpots,
    recentAttempts: sortedRecent,
  };
}
