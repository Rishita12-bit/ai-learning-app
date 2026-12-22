import {
  ExplanationLanguage,
  GradeLevel,
  SubjectLanguage,
} from "./languages";

export type { ExplanationLanguage, GradeLevel, SubjectLanguage };

export interface ExtractedChapter {
  chapterTitle: string;
  detectedBookStyle: string;
  targetTextLines: Array<{
    speaker?: string;
    targetText: string;
  }>;
  grammarBoxes: Array<{
    title: string;
    rawRules: string[];
    examples: string[];
  }>;
  vocabularyItems: Array<{
    term: string;
    meaningHint?: string;
  }>;
  cultureFacts: string[];
  textbookExercises: Array<{
    instruction: string;
    questions: string[];
  }>;
}

export interface WordMeaning {
  word: string;
  meaning: string;
}

export interface LessonLine {
  speaker?: string;
  targetText: string;
  translation: string;
  wordBreakdown: WordMeaning[];
  pronunciationTip?: string;
}

export interface GrammarTableRow {
  label: string;
  targetForm: string;
  englishMeaning: string;
}

export interface GrammarTopic {
  topicTitle: string;
  simpleExplanation: string;
  indianSchoolTrick: string;
  tableRows: GrammarTableRow[];
  examples: Array<{
    targetText: string;
    translation: string;
  }>;
}

export interface PracticeQuestion {
  id: string;
  type?: "true_false" | "short_answer" | "vocabulary";
  instruction?: string;
  prompt: string;
  hint: string;
  modelAnswer: string;
}

export interface ChapterLesson {
  id: string;
  createdAt: string;
  isDemo?: boolean;
  subjectLanguage: SubjectLanguage;
  gradeLevel: GradeLevel;
  explanationLanguage: ExplanationLanguage;
  chapterTitle: string;
  summary30Sec: string;
  lines: LessonLine[];
  grammarTopics: GrammarTopic[];
  cultureNotes: Array<{
    fact: string;
    examQuestionHint: string;
  }>;
  examPractice: {
    sectionA_comprehension: {
      passageText: string;
      questions: PracticeQuestion[];
    };
    sectionB_expression: {
      prompt: string;
      guidedClues: string[];
      modelAnswer: string;
      wordLimitHint: string;
    };
    sectionC_grammar: PracticeQuestion[];
    sectionD_culture: PracticeQuestion[];
  };
}

export type ErrorTag =
  | "accent_or_umlaut"
  | "noun_capitalization"
  | "gender_or_case"
  | "verb_conjugation"
  | "word_order"
  | "grammar_rule"
  | "spelling"
  | "vocabulary"
  | "incomplete";

export interface ItemGrade {
  questionRef: string;
  studentWritten: string;
  isCorrect: boolean;
  marksAwarded: number;
  maxMarks: number;
  errorTags: ErrorTag[];
  teacherNote: string;
  correctedAnswer: string;
}

export interface NotebookGradeResult {
  score: number;
  maxScore: number;
  overallVerdict: string;
  itemGrades: ItemGrade[];
  nextStepTip: string;
}

/**
 * Gemini JSON Schema for Step 1 (Grounded Textbook Extraction)
 */
export const EXTRACTED_CHAPTER_JSON_SCHEMA = {
  type: "OBJECT",
  properties: {
    chapterTitle: { type: "STRING" },
    detectedBookStyle: { type: "STRING" },
    targetTextLines: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          speaker: { type: "STRING" },
          targetText: { type: "STRING" },
        },
        required: ["targetText"],
      },
    },
    grammarBoxes: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          rawRules: { type: "ARRAY", items: { type: "STRING" } },
          examples: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: ["title", "rawRules", "examples"],
      },
    },
    vocabularyItems: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          term: { type: "STRING" },
          meaningHint: { type: "STRING" },
        },
        required: ["term"],
      },
    },
    cultureFacts: { type: "ARRAY", items: { type: "STRING" } },
    textbookExercises: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          instruction: { type: "STRING" },
          questions: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: ["instruction", "questions"],
      },
    },
  },
  required: [
    "chapterTitle",
    "detectedBookStyle",
    "targetTextLines",
    "grammarBoxes",
    "vocabularyItems",
    "cultureFacts",
    "textbookExercises",
  ],
} as const;

/**
 * Gemini JSON Schema for Step 2 (CBSE Class 6-8 Structured Lesson + Section A-D Practice)
 */
export const LESSON_JSON_SCHEMA = {
  type: "OBJECT",
  properties: {
    chapterTitle: { type: "STRING" },
    summary30Sec: { type: "STRING" },
    lines: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          speaker: { type: "STRING" },
          targetText: { type: "STRING" },
          translation: { type: "STRING" },
          wordBreakdown: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                word: { type: "STRING" },
                meaning: { type: "STRING" },
              },
              required: ["word", "meaning"],
            },
          },
          pronunciationTip: { type: "STRING" },
        },
        required: ["targetText", "translation", "wordBreakdown"],
      },
    },
    grammarTopics: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          topicTitle: { type: "STRING" },
          simpleExplanation: { type: "STRING" },
          indianSchoolTrick: { type: "STRING" },
          tableRows: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                label: { type: "STRING" },
                targetForm: { type: "STRING" },
                englishMeaning: { type: "STRING" },
              },
              required: ["label", "targetForm", "englishMeaning"],
            },
          },
          examples: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                targetText: { type: "STRING" },
                translation: { type: "STRING" },
              },
              required: ["targetText", "translation"],
            },
          },
        },
        required: [
          "topicTitle",
          "simpleExplanation",
          "indianSchoolTrick",
          "tableRows",
          "examples",
        ],
      },
    },
    cultureNotes: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          fact: { type: "STRING" },
          examQuestionHint: { type: "STRING" },
        },
        required: ["fact", "examQuestionHint"],
      },
    },
    examPractice: {
      type: "OBJECT",
      properties: {
        sectionA_comprehension: {
          type: "OBJECT",
          properties: {
            passageText: { type: "STRING" },
            questions: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  id: { type: "STRING" },
                  type: { type: "STRING" },
                  prompt: { type: "STRING" },
                  hint: { type: "STRING" },
                  modelAnswer: { type: "STRING" },
                },
                required: ["id", "type", "prompt", "hint", "modelAnswer"],
              },
            },
          },
          required: ["passageText", "questions"],
        },
        sectionB_expression: {
          type: "OBJECT",
          properties: {
            prompt: { type: "STRING" },
            guidedClues: { type: "ARRAY", items: { type: "STRING" } },
            modelAnswer: { type: "STRING" },
            wordLimitHint: { type: "STRING" },
          },
          required: ["prompt", "guidedClues", "modelAnswer", "wordLimitHint"],
        },
        sectionC_grammar: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              id: { type: "STRING" },
              instruction: { type: "STRING" },
              prompt: { type: "STRING" },
              hint: { type: "STRING" },
              modelAnswer: { type: "STRING" },
            },
            required: ["id", "instruction", "prompt", "hint", "modelAnswer"],
          },
        },
        sectionD_culture: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              id: { type: "STRING" },
              prompt: { type: "STRING" },
              hint: { type: "STRING" },
              modelAnswer: { type: "STRING" },
            },
            required: ["id", "prompt", "hint", "modelAnswer"],
          },
        },
      },
      required: [
        "sectionA_comprehension",
        "sectionB_expression",
        "sectionC_grammar",
        "sectionD_culture",
      ],
    },
  },
  required: [
    "chapterTitle",
    "summary30Sec",
    "lines",
    "grammarTopics",
    "cultureNotes",
    "examPractice",
  ],
} as const;

export const NOTEBOOK_GRADE_JSON_SCHEMA = {
  type: "OBJECT",
  properties: {
    score: { type: "NUMBER" },
    maxScore: { type: "NUMBER" },
    overallVerdict: { type: "STRING" },
    itemGrades: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          questionRef: { type: "STRING" },
          studentWritten: { type: "STRING" },
          isCorrect: { type: "BOOLEAN" },
          marksAwarded: { type: "NUMBER" },
          maxMarks: { type: "NUMBER" },
          errorTags: { type: "ARRAY", items: { type: "STRING" } },
          teacherNote: { type: "STRING" },
          correctedAnswer: { type: "STRING" },
        },
        required: [
          "questionRef",
          "studentWritten",
          "isCorrect",
          "marksAwarded",
          "maxMarks",
          "errorTags",
          "teacherNote",
          "correctedAnswer",
        ],
      },
    },
    nextStepTip: { type: "STRING" },
  },
  required: [
    "score",
    "maxScore",
    "overallVerdict",
    "itemGrades",
    "nextStepTip",
  ],
} as const;
