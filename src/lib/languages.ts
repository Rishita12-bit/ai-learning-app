export type SubjectLanguage = "french" | "german";
export type GradeLevel = 6 | 7 | 8;
export type ExplanationLanguage = "english" | "hinglish";

export interface LanguageConfig {
  id: SubjectLanguage;
  label: string;
  nativeName: string;
  ttsLang: string;
  specialCharsLabel: string;
  specialChars: string[];
  sampleBooksHint: string;
  strictChecksLabel: string;
  answerPlaceholder: string;
  sectionTitles: {
    sectionA: string;
    sectionB: string;
    sectionC: string;
    sectionD: string;
  };
  sampleButtonLabel: string;
}

export const LANGUAGE_CONFIG: Record<SubjectLanguage, LanguageConfig> = {
  french: {
    id: "french",
    label: "French",
    nativeName: "Français",
    ttsLang: "fr-FR",
    specialCharsLabel: "French Accents",
    specialChars: [
      "é",
      "è",
      "ê",
      "ë",
      "à",
      "â",
      "ç",
      "î",
      "ï",
      "ô",
      "ù",
      "û",
      "œ",
      "’",
    ],
    sampleBooksHint:
      "Apprenons le français, Mon Passeport, Enchanté, or any private CBSE French book",
    strictChecksLabel: "Accents + Gender + Verbs",
    answerPlaceholder:
      "Type your French answer here (or write in notebook below)...",
    sectionTitles: {
      sectionA: "Section A : Compréhension (Reading)",
      sectionB: "Section B : Expression Écrite (Writing)",
      sectionC: "Section C : Grammaire (Highest Weightage)",
      sectionD: "Section D : Culture et Civilisation",
    },
    sampleButtonLabel: "Try Sample Class 7 French Chapter",
  },
  german: {
    id: "german",
    label: "German",
    nativeName: "Deutsch",
    ttsLang: "de-DE",
    specialCharsLabel: "German Characters",
    specialChars: ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"],
    sampleBooksHint:
      "Hallo Deutsch!, Beste Freunde, Planetino, Wir, or any private CBSE German book",
    strictChecksLabel: "Umlauts (ä/ö/ü/ß) + Nouns + Cases",
    answerPlaceholder:
      "Type your German answer here (remember Capital Nouns & ä/ö/ü/ß)...",
    sectionTitles: {
      sectionA: "Section A : Leseverstehen (Reading)",
      sectionB: "Section B : Schreiben (E-Mail / Dialog)",
      sectionC: "Section C : Grammatik (Cases & Verbs)",
      sectionD: "Section D : Landeskunde & Wortschatz (Culture)",
    },
    sampleButtonLabel: "Try Sample Class 7 German Chapter",
  },
};
