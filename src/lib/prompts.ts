import { LANGUAGE_CONFIG } from "./languages";
import {
  ExtractedChapter,
  ExplanationLanguage,
  GradeLevel,
  SubjectLanguage,
} from "./schemas";

const GRADE_SCOPE_GUIDE: Record<SubjectLanguage, Record<GradeLevel, string>> = {
  french: {
    6: "CBSE Class 6 French (Beginner): Focus on greetings, numbers, family, articles (le/la/les/un/une/des), être, avoir, regular -er verbs in present tense, and 5-sentence simple descriptions. Do NOT introduce complex past/subjunctive tenses.",
    7: "CBSE Class 7 French (Intermediate Beginner): Focus on food/partitive articles (du/de la/de l'/des), house/clothing/weather, regular -ir/-re verbs, common irregulars (aller, faire, prendre, boire, venir), possessive/demonstrative adjectives, and negation (ne...pas).",
    8: "CBSE Class 8 French (Pre-Intermediate): Focus on passé composé (avoir & être), futur proche / futur simple, pronouns (COD/COI, y, en if present), travel/city vocabulary, and short informal letters/dialogues.",
  },
  german: {
    6: "CBSE Class 6 German (Beginner - A1.1): Focus on greetings, numbers, family, school objects, definite/indefinite articles (der/die/das, ein/eine), sein, haben, regular verb endings (-e, -st, -t, -en), W-Fragen vs Ja/Nein Fragen, and simple 5-sentence introductions.",
    7: "CBSE Class 7 German (Intermediate Beginner - A1.2): Focus on Akkusativ case (der->den, ein->einen), food/hobbies/daily routine, stem-changing verbs (essen, sprechen, fahren, lesen), modal verbs (können, möchten, müssen), separable verbs (trennbar), and negation (nicht / kein).",
    8: "CBSE Class 8 German (Pre-Intermediate - A2.1): Focus on Perfekt past tense (haben/sein + Partizip II), Dativ case basics (dem/der/den), Wechselpräpositionen / basic prepositions, conjunctions (weil, denn, aber, und), and short informal E-Mails / dialogues.",
  },
};

const LANGUAGE_EXTRACTION_RULES: Record<SubjectLanguage, string> = {
  french:
    "Preserve ALL French accents and diacritics accurately (é, è, ê, ë, à, â, ç, î, ï, ô, ù, û, œ) and keep text untouched in French.",
  german:
    "Preserve ALL German umlauts, Eszett (ä, ö, ü, ß, Ä, Ö, Ü), and exact noun capitalization (all German nouns start with a capital letter!). Keep text untouched in German.",
};

const LANGUAGE_GRADING_RULES: Record<SubjectLanguage, string> = {
  french: `1. Do NOT be overly generous. Deduct marks (e.g. 0.5 marks out of 1) if:
   - A required French accent is missing or wrong (e.g. "ecole" instead of "école", "a" instead of "à", "francais" instead of "français") -> tag "accent_or_umlaut".
   - Gender/number agreement is wrong (e.g. "un maison", "des petit livres") -> tag "gender_or_case".
   - Verb ending is wrong for the subject (e.g. "nous mange" instead of "nous mangeons") -> tag "verb_conjugation".
   - Spelling or wrong word -> tag "spelling" or "vocabulary".`,
  german: `1. Do NOT be overly generous. Deduct marks (e.g. 0.5 marks out of 1) if:
   - A required German umlaut or ß is missing/wrong (e.g. "mochte" instead of "möchte", "Apfel" vs "Äpfel", "strasse" instead of "Straße") -> tag "accent_or_umlaut".
   - A German noun is NOT capitalized (e.g. "der tisch" instead of "der Tisch", "das wasser" instead of "das Wasser") -> tag "noun_capitalization".
   - Grammatical gender or Nominativ/Akkusativ/Dativ case ending is wrong (e.g. "Ich esse der Apfel" instead of "den Apfel") -> tag "gender_or_case".
   - Verb conjugation or Verb-Second (V2) word order is wrong -> tag "verb_conjugation" or "word_order".`,
};

export function buildExtractionPrompt(
  gradeLevel: GradeLevel,
  subjectLanguage: SubjectLanguage
): string {
  const cfg = LANGUAGE_CONFIG[subjectLanguage];
  return `You are an expert OCR and curriculum parser for Indian CBSE middle-school ${cfg.label} textbooks (such as ${cfg.sampleBooksHint}).

Target Grade: Class ${gradeLevel} ${cfg.label}

Carefully inspect the uploaded textbook page image(s) and extract the printed textbook content verbatim into JSON.

CRITICAL EXTRACTION RULES:
1. ${LANGUAGE_EXTRACTION_RULES[subjectLanguage]}
2. Read speech bubbles, dialogues, sidebars, grammar boxes, vocabulary lists, and culture/Landeskunde snippets in natural reading order.
3. IGNORE handwritten pencil or pen answers already written by a student inside fill-in-the-blank exercises—extract the blank questions cleanly as "_____" instead of copying the student's handwriting.
4. Do NOT invent culture facts or grammar rules that are not visible on the pages.`;
}

export function buildLessonPrompt(
  extracted: ExtractedChapter,
  gradeLevel: GradeLevel,
  subjectLanguage: SubjectLanguage,
  explanationLanguage: ExplanationLanguage
): string {
  const cfg = LANGUAGE_CONFIG[subjectLanguage];
  const langInstruction =
    explanationLanguage === "hinglish"
      ? `Write all explanations, translations, summaries, and memory tricks in warm, super-clear Hinglish (Hindi + English written in Roman script). Keep ${cfg.label} words in ${cfg.label}.`
      : `Write all explanations, translations, summaries, and memory tricks in simple, encouraging Indian-school English suitable for an 11-14 year old student.`;

  const sectionHint =
    subjectLanguage === "german"
      ? `   - sectionA_comprehension: A short 4-6 sentence German passage inspired by the chapter + 3 questions (1 "true_false" / Richtig-Falsch, 1 "short_answer", 1 "vocabulary" Gegenteil/synonym).
   - sectionB_expression: 1 guided writing task (E-Mail or Dialog) matching Class ${gradeLevel} level with 3-4 German clue points and a complete modelAnswer.
   - sectionC_grammar: 4 CBSE-style German grammar questions (articles der/die/das/den/einen, verb conjugation, sentence building / W-Fragen) with helpful "hint" and exact "modelAnswer".
   - sectionD_culture: 2-3 short Landeskunde/culture or vocabulary questions strictly from extracted.cultureFacts (or chapter vocabulary if none present).`
      : `   - sectionA_comprehension: A short 4-6 sentence French passage inspired by the chapter + 3 questions (1 "true_false" / Vrai-Faux, 1 "short_answer", 1 "vocabulary" contraire/synonym).
   - sectionB_expression: 1 guided writing task matching Class ${gradeLevel} level with 3-4 French clue words and a complete modelAnswer.
   - sectionC_grammar: 4 CBSE-style grammar questions (fill-in-the-blanks, conjugate, or change to negative) with helpful "hint" and exact "modelAnswer".
   - sectionD_culture: 2-3 short questions strictly from extracted.cultureFacts (if cultureFacts is empty, ask 2 basic vocabulary/chapter-theme questions instead).`;

  return `You are a friendly, exam-focused CBSE ${cfg.label} tutor in India teaching a Class ${gradeLevel} student from their school's private ${cfg.label} textbook.

${GRADE_SCOPE_GUIDE[subjectLanguage][gradeLevel]}

EXPLANATION LANGUAGE:
${langInstruction}

GROUNDED TEXTBOOK CONTENT (Extracted from the student's scanned chapter):
${JSON.stringify(extracted, null, 2)}

YOUR TASK:
Convert this exact chapter into a structured CBSE exam-ready lesson JSON following these strict rules:
1. "summary30Sec": A crisp 2-3 sentence overview of what happens in this chapter and what exam topics it covers.
2. "lines": Take every dialogue/story sentence from targetTextLines. Put the ${cfg.label} sentence in "targetText", its natural translation in "translation", 2-5 key word meanings in "wordBreakdown", and a short Indian-student-friendly "pronunciationTip".
3. "grammarTopics": Explain the grammar points present in this chapter clearly for Class ${gradeLevel}. Include a concrete "indianSchoolTrick" (a quick memory shortcut to avoid losing marks) and clean conjugation/case tableRows ("targetForm").
4. "cultureNotes": ONLY use culture facts actually present in extracted.cultureFacts (if none are present, return an empty array rather than inventing facts).
5. "examPractice": Create an authentic CBSE 4-Section practice set strictly grounded in this chapter's vocabulary and grammar:
${sectionHint}`;
}

export function buildNotebookGradePrompt(params: {
  subjectLanguage: SubjectLanguage;
  gradeLevel: GradeLevel;
  explanationLanguage: ExplanationLanguage;
  questionsContext: Array<{ prompt: string; modelAnswer: string }>;
  typedAnswersText?: string;
}): string {
  const {
    subjectLanguage,
    gradeLevel,
    explanationLanguage,
    questionsContext,
    typedAnswersText,
  } = params;

  const cfg = LANGUAGE_CONFIG[subjectLanguage];
  const feedbackStyle =
    explanationLanguage === "hinglish"
      ? `Give teacherNote and nextStepTip in friendly Hinglish (Roman script) while keeping ${cfg.label} corrections exact.`
      : `Give teacherNote and nextStepTip in clear, encouraging English.`;

  return `You are a strict yet encouraging CBSE Class ${gradeLevel} ${cfg.label} school teacher checking a student's practice answers.

${feedbackStyle}

QUESTIONS & REFERENCE ANSWERS:
${JSON.stringify(questionsContext, null, 2)}

${
  typedAnswersText
    ? `STUDENT'S TYPED ANSWERS:\n${typedAnswersText}`
    : "STUDENT'S ANSWER SHEET: Read the student's handwritten answers from the attached notebook photo carefully."
}

STRICT CBSE ${cfg.label.toUpperCase()} GRADING RULES:
${LANGUAGE_GRADING_RULES[subjectLanguage]}
2. Award 1 mark per short grammar/comprehension question (or proportional marks for writing tasks) and compute total score and maxScore accurately.
3. Always provide exact "correctedAnswer" in ${cfg.label} and a specific, actionable "teacherNote" explaining *why* marks were awarded or deducted.`;
}
