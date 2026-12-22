import {
  ChapterLesson,
  ExplanationLanguage,
  NotebookGradeResult,
  SubjectLanguage,
} from "./schemas";

function getFrenchDemoLesson(
  explanationLanguage: ExplanationLanguage
): ChapterLesson {
  const isHinglish = explanationLanguage === "hinglish";

  return {
    id: "demo-class7-french-cantine",
    createdAt: new Date().toISOString(),
    isDemo: true,
    subjectLanguage: "french",
    gradeLevel: 7,
    explanationLanguage,
    chapterTitle: "Leçon 3 : À la cantine du collège (Demo Chapter)",
    summary30Sec: isHinglish
      ? "Is chapter mein Riya aur Aarav school canteen mein lunch order karte hain. Exam ke liye isme 2 super important topics hain: Partitive Articles (du, de la, de l', des) aur 'prendre / boire' verbs — Section C Grammar mein yeh pakka aate hain!"
      : "In this chapter, Riya and Aarav order lunch at their school canteen. For CBSE Class 7 exams, this chapter teaches two high-weightage topics: Partitive Articles (du, de la, de l', des) and the verbs prendre / boire.",
    lines: [
      {
        speaker: "Aarav",
        targetText:
          "J'ai faim ! Qu'est-ce que tu prends à la cantine aujourd'hui ?",
        translation: isHinglish
          ? "Mujhe bhook lagi hai! Aaj tum canteen mein kya le rahe ho?"
          : "I'm hungry! What are you having at the canteen today?",
        wordBreakdown: [
          { word: "J'ai faim", meaning: "I am hungry (lit: I have hunger)" },
          { word: "tu prends", meaning: "you take / you are having" },
          { word: "aujourd'hui", meaning: "today" },
        ],
        pronunciationTip:
          "Say 'J'ai faim' like 'zhay fan' (nasal sound). In 'prends', both 'd' and 's' are silent: 'prahn'.",
      },
      {
        speaker: "Riya",
        targetText:
          "Je prends du riz, de la salade et des fruits. Et comme dessert, je veux de la glace.",
        translation: isHinglish
          ? "Main thoda chawal (rice), salad aur fruits le rahi hoon. Aur dessert mein mujhe ice cream chahiye."
          : "I am having some rice, some salad, and some fruits. And for dessert, I want some ice cream.",
        wordBreakdown: [
          { word: "du riz", meaning: "some rice (masculine)" },
          { word: "de la salade", meaning: "some salad (feminine)" },
          { word: "des fruits", meaning: "some fruits (plural)" },
          { word: "la glace", meaning: "ice cream" },
        ],
        pronunciationTip:
          "In 'riz' and 'fruits', the final 'z' and 'ts' are silent ('ree', 'frwee').",
      },
      {
        speaker: "Aarav",
        targetText:
          "Moi, je ne mange pas de viande. Je bois de l'eau minérale et je prends du fromage.",
        translation: isHinglish
          ? "Main meat nahi khata. Main mineral water peeta hoon aur cheese leta hoon."
          : "Me, I don't eat meat. I drink mineral water and I take some cheese.",
        wordBreakdown: [
          { word: "ne mange pas de", meaning: "do not eat (any)" },
          { word: "je bois", meaning: "I drink" },
          { word: "de l'eau", meaning: "some water" },
          { word: "du fromage", meaning: "some cheese" },
        ],
        pronunciationTip:
          "Notice 'ne ... pas de viande' — after negative 'ne...pas', 'de la' changes to just 'de'!",
      },
    ],
    grammarTopics: [
      {
        topicTitle: "Les articles partitifs (du, de la, de l', des)",
        simpleExplanation: isHinglish
          ? "Jab hum kisi cheez ki exact quantity nahi batate — bas 'thoda sa' ya 'some' bolte hain (khaane-peene ki cheezon ke saath) — toh partitive article lagta hai."
          : "Used before uncountable food and drink nouns to mean 'some' or 'any'. Match the gender and number of the noun.",
        indianSchoolTrick: isHinglish
          ? "CBSE Exam Trap: Agar sentence NEGATIVE (ne...pas) mein hai, toh du / de la / de l' / des sab hatkar sirf 'de' (ya d') ban jaate hain! Exception: aimer / préférer / adorer / détester ke saath le/la/les lagta hai."
          : "CBSE Exam Trap: In negative sentences (ne...pas), du / de la / de l' / des ALL change to 'de' (or d' before a vowel)! Exception: With aimer / adorer / détester, always use le / la / l' / les.",
        tableRows: [
          {
            label: "Masculine Singular",
            targetForm: "du (de + le)",
            englishMeaning: "some (du pain, du fromage, du lait)",
          },
          {
            label: "Feminine Singular",
            targetForm: "de la",
            englishMeaning: "some (de la salade, de la soupe)",
          },
          {
            label: "Before Vowel / Silent H",
            targetForm: "de l'",
            englishMeaning: "some (de l'eau, de l'huile)",
          },
          {
            label: "Plural (Masc. & Fem.)",
            targetForm: "des",
            englishMeaning: "some (des fruits, des légumes)",
          },
          {
            label: "Negative (ne...pas)",
            targetForm: "de / d'",
            englishMeaning: "not any (Je ne bois pas de café)",
          },
        ],
        examples: [
          {
            targetText: "Elle mange du pain avec de la confiture.",
            translation: isHinglish
              ? "Woh bread ke saath jam khati hai."
              : "She eats some bread with some jam.",
          },
          {
            targetText: "Il ne prend pas de sucre dans son thé.",
            translation: isHinglish
              ? "Woh apni chai mein cheeni nahi leta (negative = 'de'!)."
              : "He does not take any sugar in his tea (negative uses 'de').",
          },
        ],
      },
      {
        topicTitle: "Le verbe « prendre » (to take / to have food)",
        simpleExplanation: isHinglish
          ? "'Prendre' ek irregular verb hai jo canteen ya restaurant mein order karne ke liye use hota hai. Plural mein 'd' hat jaata hai aur 'ils/elles' mein double 'nn' aata hai."
          : "An essential irregular -re verb used when ordering or having food and drinks.",
        indianSchoolTrick: isHinglish
          ? "Shortcut: Singular (je, tu, il) mein 'd' rehta hai (prends, prends, prend). Plural (nous, vous, ils) mein 'd' gayab aur 'ils/elles' mein double N -> prennent!"
          : "Memory Trick: Keep the 'd' in singular (je prends, tu prends, il prend). Drop the 'd' in plural (nous prenons, vous prenez, ils prennent).",
        tableRows: [
          { label: "Je", targetForm: "prends", englishMeaning: "I take / have" },
          { label: "Tu", targetForm: "prends", englishMeaning: "You take" },
          {
            label: "Il / Elle",
            targetForm: "prend",
            englishMeaning: "He / She takes (no 's'!)",
          },
          {
            label: "Nous",
            targetForm: "prenons",
            englishMeaning: "We take (no 'd'!)",
          },
          { label: "Vous", targetForm: "prenez", englishMeaning: "You take" },
          {
            label: "Ils / Elles",
            targetForm: "prennent",
            englishMeaning: "They take (double 'n'!)",
          },
        ],
        examples: [
          {
            targetText: "Nous prenons le petit-déjeuner à sept heures.",
            translation: isHinglish
              ? "Hum 7 baje breakfast karte hain."
              : "We have breakfast at 7 o'clock.",
          },
        ],
      },
    ],
    cultureNotes: [
      {
        fact: isHinglish
          ? "France mein school canteen (la cantine) mein bacchon ko multi-course meal milta hai: entrée (starter), plat principal (main dish), aur fromage ya dessert."
          : "In France, a traditional school canteen (la cantine) serves a balanced multi-course lunch: entrée (starter), plat principal (main course), and cheese or dessert.",
        examQuestionHint:
          "Common Section D question: 'Quels sont les repas français ?' or 'Que mange-t-on à la cantine en France ?'",
      },
      {
        fact: isHinglish
          ? "France mein 'le pain' (bread/baguette) aur 'le fromage' (cheese) har meal ka important part maane jaate hain."
          : "Bread (la baguette) and cheese (le fromage) are staple parts of daily French meals.",
        examQuestionHint:
          "Often tested as Fill-in-the-blank or Match-the-following in Section D.",
      },
    ],
    examPractice: {
      sectionA_comprehension: {
        passageText:
          "Le midi, Sophie va à la cantine avec son ami Paul. Sophie a très faim. Elle prend de la soupe, du poulet et une pomme. Paul est végétarien ; il ne mange pas de poulet. Il prend du riz, des légumes et il boit de l'eau.",
        questions: [
          {
            id: "a1",
            type: "true_false",
            prompt: "Vrai ou Faux : Paul mange du poulet à la cantine.",
            hint: isHinglish
              ? "Passage mein 'végétarien' aur 'ne mange pas de' wali line dekho."
              : "Check the line mentioning 'végétarien' and 'ne mange pas de'.",
            modelAnswer: "Faux (Paul est végétarien, il ne mange pas de poulet).",
          },
          {
            id: "a2",
            type: "short_answer",
            prompt: "Qu'est-ce que Sophie prend à la cantine ?",
            hint: isHinglish
              ? "Teeno food items likhna mat bhoolna (soupe, poulet, pomme)."
              : "Include all three food items Sophie takes.",
            modelAnswer: "Sophie prend de la soupe, du poulet et une pomme.",
          },
          {
            id: "a3",
            type: "vocabulary",
            prompt: "Trouvez le mot pour « water » dans le texte.",
            hint: isHinglish
              ? "'water' ke liye French word passage ki last line mein hai."
              : "Look at the very last word of the passage for 'water'.",
            modelAnswer: "l'eau (eau)",
          },
        ],
      },
      sectionB_expression: {
        prompt:
          "Écrivez 5 phrases simples sur votre petit-déjeuner ou votre déjeuner à l'école (Write 5 simple sentences about your breakfast or school lunch).",
        guidedClues: [
          "le matin / à midi",
          "je prends...",
          "du pain / du lait / des fruits",
          "je bois...",
          "j'aime...",
        ],
        modelAnswer:
          "Le matin, je prends mon petit-déjeuner à sept heures. Je mange du pain avec du beurre. Je bois du lait ou du jus d'orange. À midi, je prends du riz et des légumes à la cantine. J'aime beaucoup les fruits !",
        wordLimitHint: "30–45 words (5 marks in CBSE Class 7)",
      },
      sectionC_grammar: [
        {
          id: "c1",
          instruction:
            "Complétez avec l'article partitif (du, de la, de l', des, de) :",
          prompt: "Tu bois _____ eau minérale ?",
          hint: isHinglish
            ? "'eau' vowel se start hota hai aur sentence positive hai."
            : "'eau' starts with a vowel and the sentence is affirmative.",
          modelAnswer: "de l'",
        },
        {
          id: "c2",
          instruction: "Complétez avec l'article partitif :",
          prompt: "Non, je ne prends pas _____ café le soir.",
          hint: isHinglish
            ? "Dhyan do! Sentence mein 'ne ... pas' hai (Negative rule)."
            : "Watch out! This is a negative sentence (ne...pas).",
          modelAnswer: "de",
        },
        {
          id: "c3",
          instruction: "Conjuguez le verbe entre parenthèses au présent :",
          prompt: "Nous _____ (prendre) le déjeuner ensemble.",
          hint: isHinglish
            ? "'nous' ke saath 'prendre' mein 'd' hat jaata hai!"
            : "Drop the 'd' in the 'nous' form of prendre.",
          modelAnswer: "prenons",
        },
        {
          id: "c4",
          instruction: "Conjuguez le verbe entre parenthèses au présent :",
          prompt: "Ils _____ (prendre) des croissants.",
          hint: isHinglish
            ? "'ils' ke saath double 'nn' aata hai."
            : "Remember the double 'n' in the ils/elles form.",
          modelAnswer: "prennent",
        },
      ],
      sectionD_culture: [
        {
          id: "d1",
          prompt: "Nommez deux aliments de base (staple foods) en France.",
          hint: isHinglish
            ? "Culture notes mein bread aur cheese ka French naam dekho."
            : "Check the Culture notes for bread and cheese in French.",
          modelAnswer: "Le pain (la baguette) et le fromage.",
        },
        {
          id: "d2",
          prompt:
            "Comment appelle-t-on le starter (first course) d'un repas français ?",
          hint: isHinglish
            ? "'E' se start hota hai — Culture note 1 mein hai."
            : "Starts with 'e' — mentioned in the first culture note.",
          modelAnswer: "L'entrée (une entrée).",
        },
      ],
    },
  };
}

function getGermanDemoLesson(
  explanationLanguage: ExplanationLanguage
): ChapterLesson {
  const isHinglish = explanationLanguage === "hinglish";

  return {
    id: "demo-class7-german-kantine",
    createdAt: new Date().toISOString(),
    isDemo: true,
    subjectLanguage: "german",
    gradeLevel: 7,
    explanationLanguage,
    chapterTitle: "Lektion 3 : Essen und Trinken in der Pause (Demo Chapter)",
    summary30Sec: isHinglish
      ? "Is chapter mein Mia aur Kabir school break (Pause) mein khaane-peene ki baatein karte hain. CBSE Class 7 German exam ke liye isme 2 super important topics hain: Akkusativ Case (der -> den, ein -> einen) aur 'essen / trinken / möchten' verbs!"
      : "In this chapter, Mia and Kabir talk about snacks and drinks during school break. For CBSE Class 7 German exams, this lesson covers two essential Section C topics: the Akkusativ case (der -> den, ein -> einen) and stem-changing/polite verbs (essen, trinken, möchten).",
    lines: [
      {
        speaker: "Kabir",
        targetText: "Ich habe Hunger! Was isst du heute in der Pause, Mia?",
        translation: isHinglish
          ? "Mujhe bhook lagi hai! Mia, aaj tum break mein kya kha rahi ho?"
          : "I'm hungry! What are you eating during the break today, Mia?",
        wordBreakdown: [
          { word: "Ich habe Hunger", meaning: "I am hungry (lit: I have hunger)" },
          { word: "Was isst du", meaning: "What are you eating" },
          { word: "die Pause", meaning: "the break (recess)" },
        ],
        pronunciationTip:
          "Say 'Ich' softly like 'ikh' (not 'ik'). Notice 'Hunger' and 'Pause' start with CAPITAL letters because all German nouns are capitalized!",
      },
      {
        speaker: "Mia",
        targetText:
          "Ich esse einen Apfel und ein Käsebrot. Und ich trinke einen Apfelsaft.",
        translation: isHinglish
          ? "Main ek apple aur ek cheese sandwich kha rahi hoon. Aur main ek apple juice pee rahi hoon."
          : "I am eating an apple and a cheese sandwich. And I am drinking an apple juice.",
        wordBreakdown: [
          { word: "einen Apfel", meaning: "an apple (der Apfel -> Akkusativ!)" },
          { word: "ein Käsebrot", meaning: "a cheese bread/sandwich (das Brot)" },
          { word: "ich trinke", meaning: "I drink" },
          { word: "einen Apfelsaft", meaning: "an apple juice (der Saft)" },
        ],
        pronunciationTip:
          "In 'Käsebrot', pronounce 'ä' like 'eh' ('keh-zeh-broht'). Notice 'Apfel' and 'Saft' are masculine (der), so after 'esse/trinke' they become 'einen'!",
      },
      {
        speaker: "Kabir",
        targetText:
          "Ich möchte keinen Saft. Ich nehme eine Brezel und ein Wasser.",
        translation: isHinglish
          ? "Mujhe juice nahi chahiye. Main ek pretzel aur ek water le raha hoon."
          : "I would not like any juice. I'll have a pretzel and a water.",
        wordBreakdown: [
          { word: "ich möchte", meaning: "I would like" },
          { word: "keinen Saft", meaning: "no / not any juice (negative)" },
          { word: "ich nehme", meaning: "I take" },
          { word: "eine Brezel", meaning: "a pretzel (die Brezel)" },
        ],
        pronunciationTip:
          "In German, 'z' in 'Brezel' sounds like 'ts' ('bret-sel'), and 'W' in 'Wasser' sounds like English 'V' ('vas-ser').",
      },
    ],
    grammarTopics: [
      {
        topicTitle: "Der Akkusativ (Direct Object: der → den, ein → einen)",
        simpleExplanation: isHinglish
          ? "Jab kisi sentence mein koi action directly kisi cheez par hota hai (jaise essen, trinken, haben, nehmen, möchten), toh woh object Akkusativ mein chala jaata hai."
          : "When a noun is the direct object of verbs like essen, trinken, haben, nehmen, or möchten, it takes the Akkusativ case.",
        indianSchoolTrick: isHinglish
          ? "CBSE Golden Shortcut: Sirf MASCULINE (der) change hota hai -> 'der' ban jaata hai 'den', 'ein' ban jaata hai 'einen', 'kein' ban jaata hai 'keinen'! Feminine (die), Neuter (das), aur Plural (die) bilkul SAME rehte hain!"
          : "CBSE Golden Shortcut: ONLY Masculine changes (der -> den, ein -> einen, kein -> keinen). Feminine (die/eine), Neuter (das/ein), and Plural stay 100% unchanged!",
        tableRows: [
          {
            label: "Masculine (der)",
            targetForm: "den / einen / keinen",
            englishMeaning: "Ich esse einen Apfel (der Apfel)",
          },
          {
            label: "Feminine (die)",
            targetForm: "die / eine / keine",
            englishMeaning: "Ich esse eine Banane (NO change)",
          },
          {
            label: "Neuter (das)",
            targetForm: "das / ein / kein",
            englishMeaning: "Ich trinke ein Wasser (NO change)",
          },
          {
            label: "Plural (die)",
            targetForm: "die / — / keine",
            englishMeaning: "Ich mag keine Tomaten (NO change)",
          },
        ],
        examples: [
          {
            targetText: "Er trinkt den Orangensaft.",
            translation: isHinglish
              ? "Woh orange juice peeta hai ('der Saft' -> 'den Orangensaft')."
              : "He drinks the orange juice (masculine 'der' changes to 'den').",
          },
          {
            targetText: "Wir haben keine Schokolade.",
            translation: isHinglish
              ? "Humare paas chocolate nahi hai ('die Schokolade' -> 'keine')."
              : "We have no chocolate (feminine stays 'keine').",
          },
        ],
      },
      {
        topicTitle: "Das Verb « essen » (Stem change e → i) & « möchten »",
        simpleExplanation: isHinglish
          ? "'Essen' ek strong verb hai jisme 'du' aur 'er/sie/es' ke saath vowel 'e' badalkar 'i' ban jaata hai (isst). 'Möchten' polite request ke liye use hota hai."
          : "'Essen' changes its stem vowel from 'e' to 'i' in the du and er/sie/es forms. 'Möchten' means 'would like' and keeps the same form for ich and er/sie/es.",
        indianSchoolTrick: isHinglish
          ? "Exam Trap: 'du isst' aur 'er/sie/es isst' dono ki spelling EXACT SAME hoti hai (double s + t), aur 'ich möchte' aur 'er/sie möchte' mein bhi '-t' nahi lagta!"
          : "Exam Trap: Both 'du' and 'er/sie/es' are spelled 'isst'! And for 'möchten', 'ich möchte' and 'er/sie möchte' are identical (no extra '-t').",
        tableRows: [
          { label: "ich", targetForm: "esse / möchte", englishMeaning: "I eat / would like" },
          { label: "du", targetForm: "isst / möchtest", englishMeaning: "You eat (e -> i!)" },
          {
            label: "er / sie / es",
            targetForm: "isst / möchte",
            englishMeaning: "He / She eats (no -t on möchte!)",
          },
          { label: "wir", targetForm: "essen / möchten", englishMeaning: "We eat / would like" },
          { label: "ihr", targetForm: "esst / möchtet", englishMeaning: "You all eat" },
          {
            label: "sie / Sie",
            targetForm: "essen / möchten",
            englishMeaning: "They / You (formal) eat",
          },
        ],
        examples: [
          {
            targetText: "Meine Schwester isst gern Pizza.",
            translation: isHinglish
              ? "Meri behen ko pizza khaana pasand hai."
              : "My sister likes eating pizza.",
          },
        ],
      },
    ],
    cultureNotes: [
      {
        fact: isHinglish
          ? "Germany mein school break snack ko 'Pausenbrot' kehte hain—students aksar ghar se brown bread sandwich (Käsebrot ya Wurstbrot) aur ek fruit laate hain."
          : "In Germany, a mid-morning school snack is called a 'Pausenbrot'—students commonly bring whole-grain bread sandwiches and fruit from home.",
        examQuestionHint:
          "Section D Landeskunde question: 'Was essen deutsche Schüler oft in der Pause?'",
      },
      {
        fact: isHinglish
          ? "'Apfelschorle' (apple juice mixed with sparkling water) aur 'Brezel' (pretzel) Germany ke bahut popular snacks aur drinks hain."
          : "'Apfelschorle' (apple juice mixed with sparkling mineral water) and 'Brezel' (salted pretzel) are iconic everyday German favorites.",
        examQuestionHint:
          "Often asked in Match-the-following or 1-word Landeskunde questions.",
      },
    ],
    examPractice: {
      sectionA_comprehension: {
        passageText:
          "Es ist zehn Uhr. Lukas hat jetzt eine Pause in der Schule. Er hat großen Hunger und geht in die Kantine. Lukas kauft ein Käsebrot und eine Banane. Er möchte keine Cola trinken, sondern er trinkt eine Flasche Wasser.",
        questions: [
          {
            id: "a1",
            type: "true_false",
            prompt: "Richtig oder Falsch : Lukas trinkt eine Cola in der Pause.",
            hint: isHinglish
              ? "Last line mein 'keine Cola' check karo."
              : "Check 'keine Cola' in the last sentence.",
            modelAnswer: "Falsch (Er möchte keine Cola; er trinkt Wasser).",
          },
          {
            id: "a2",
            type: "short_answer",
            prompt: "Was kauft Lukas in der Kantine ?",
            hint: isHinglish
              ? "Dono food items likhna — aur German nouns CAPITAL letter se start karna!"
              : "Mention both items Lukas buys, and remember to capitalize German nouns!",
            modelAnswer: "Er kauft ein Käsebrot und eine Banane.",
          },
          {
            id: "a3",
            type: "vocabulary",
            prompt: "Wie heißt « school » auf Deutsch im Text ?",
            hint: isHinglish
              ? "Second sentence mein 'in der ____' dekho."
              : "Look at the second sentence ('in der ...').",
            modelAnswer: "die Schule (Schule)",
          },
        ],
      },
      sectionB_expression: {
        prompt:
          "Schreibe eine kurze E-Mail (5 Sätze) an deinen Freund über dein Frühstück oder Pausenbrot (Write 5 simple sentences about your breakfast or school snack).",
        guidedClues: [
          "Liebe/r ..., ich esse zum Frühstück...",
          "Ich trinke...",
          "In der Pause nehme ich...",
          "Ich mag... / Ich möchte...",
          "Viele Grüße, ...",
        ],
        modelAnswer:
          "Hallo Rahul, zum Frühstück esse ich ein Brot mit Butter und trinke ein Glas Milch. In der Schule habe ich um zehn Uhr Pause. In der Pause esse ich einen Apfel und eine Banane. Ich trinke auch Wasser, denn ich mag keine Cola. Viele Grüße, Ananya",
        wordLimitHint: "35–50 words (5 marks in CBSE Class 7)",
      },
      sectionC_grammar: [
        {
          id: "c1",
          instruction: "Ergänze den Artikel im Akkusativ (einen / eine / ein) :",
          prompt: "Ich esse _____ Apfel (der Apfel).",
          hint: isHinglish
            ? "'der Apfel' masculine hai — Akkusativ mein 'ein' kya banta hai?"
            : "'der Apfel' is masculine — how does 'ein' change in Akkusativ?",
          modelAnswer: "einen",
        },
        {
          id: "c2",
          instruction: "Ergänze (keinen / keine / kein) :",
          prompt: "Nein, er trinkt _____ Kaffee (der Kaffee).",
          hint: isHinglish
            ? "'der Kaffee' masculine hai aur 'trinken' Akkusativ leta hai!"
            : "'der Kaffee' is masculine and 'trinken' takes Akkusativ!",
          modelAnswer: "keinen",
        },
        {
          id: "c3",
          instruction: "Konjugiere das Verb « essen » :",
          prompt: "Was _____ (essen) du gern ?",
          hint: isHinglish
            ? "'du' ke saath stem vowel e -> i change hota hai."
            : "Stem change e -> i in the 'du' form.",
          modelAnswer: "isst",
        },
        {
          id: "c4",
          instruction: "Konjugiere das Verb « möchten » :",
          prompt: "Mia _____ (möchten) ein Wasser trinken.",
          hint: isHinglish
            ? "'er/sie' (Mia) form mein 'möchten' ke end mein '-t' nahi lagta!"
            : "For er/sie, möchten ends in '-e' (not '-t').",
          modelAnswer: "möchte",
        },
      ],
      sectionD_culture: [
        {
          id: "d1",
          prompt:
            "Wie nennt man das Essen für die Schulpause in Deutschland (What is a German school break snack called)?",
          hint: isHinglish
            ? "Culture Note 1 dekho — 'P' se start hota hai aur Capital letter se likhna!"
            : "Check Culture Note 1 — starts with capital 'P'.",
          modelAnswer: "Das Pausenbrot (Pausenbrot).",
        },
        {
          id: "d2",
          prompt: "Was ist « Apfelschorle » ?",
          hint: isHinglish
            ? "Apple juice + sparkling water in German/English."
            : "Mention apple juice mixed with sparkling mineral water.",
          modelAnswer: "Apfelsaft mit Mineralwasser (apple juice with sparkling water).",
        },
      ],
    },
  };
}

export function getDemoChapterLesson(
  subjectLanguage: SubjectLanguage,
  explanationLanguage: ExplanationLanguage
): ChapterLesson {
  return subjectLanguage === "german"
    ? getGermanDemoLesson(explanationLanguage)
    : getFrenchDemoLesson(explanationLanguage);
}

export function getDemoNotebookGrade(
  subjectLanguage: SubjectLanguage,
  explanationLanguage: ExplanationLanguage
): NotebookGradeResult {
  const isHinglish = explanationLanguage === "hinglish";

  if (subjectLanguage === "german") {
    return {
      score: 3,
      maxScore: 4,
      overallVerdict: isHinglish
        ? "Bahut accha attempt! Sirf ek Akkusativ masculine ending ('keinen') check karna hai—baaki German conjugation aur capitalization bilkul sahi hai."
        : "Great job! Just watch one masculine Akkusativ ending ('keinen'); your verb conjugations and noun rules are solid.",
      itemGrades: [
        {
          questionRef: "Q1 (Ich esse _____ Apfel)",
          studentWritten: "einen",
          isCorrect: true,
          marksAwarded: 1,
          maxMarks: 1,
          errorTags: [],
          teacherNote: isHinglish
            ? "Bilkul sahi! 'der Apfel' masculine hai isliye Akkusativ mein 'einen' lagaya."
            : "Spot on! Masculine 'der Apfel' correctly takes 'einen' in Akkusativ.",
          correctedAnswer: "Ich esse einen Apfel.",
        },
        {
          questionRef: "Q2 (Er trinkt _____ Kaffee)",
          studentWritten: "kein",
          isCorrect: false,
          marksAwarded: 0,
          maxMarks: 1,
          errorTags: ["gender_or_case"],
          teacherNote: isHinglish
            ? "Marks deducted: 'der Kaffee' masculine hai aur 'trinken' ke baad Akkusativ lagta hai, toh 'kein' nahi balki 'keinen' aayega."
            : "Marks deducted: 'der Kaffee' is masculine and 'trinken' takes Akkusativ, so use 'keinen' instead of 'kein'.",
          correctedAnswer: "Nein, er trinkt keinen Kaffee.",
        },
        {
          questionRef: "Q3 (Was _____ du gern ?)",
          studentWritten: "isst",
          isCorrect: true,
          marksAwarded: 1,
          maxMarks: 1,
          errorTags: [],
          teacherNote: isHinglish
            ? "Perfect! 'du' ke saath stem change e -> i (isst) bilkul sahi hai."
            : "Correct! Good job applying the e -> i stem change in 'isst'.",
          correctedAnswer: "Was isst du gern ?",
        },
        {
          questionRef: "Q4 (Culture: Pausenbrot)",
          studentWritten: "Pausenbrot",
          isCorrect: true,
          marksAwarded: 1,
          maxMarks: 1,
          errorTags: [],
          teacherNote: isHinglish
            ? "Full marks! Capital 'P' aur exact spelling dono sahi hain."
            : "Full marks! Exact spelling and noun capitalization.",
          correctedAnswer: "Das Pausenbrot.",
        },
      ],
      nextStepTip: isHinglish
        ? "Next 2 minutes mein 'der -> den / einen / keinen' ke 3 examples revise kar lo—Section C mein 3–4 marks pakke!"
        : "Spend 2 minutes reviewing masculine Akkusativ (der -> den / einen / keinen) to lock in easy Section C marks.",
    };
  }

  return {
    score: 3,
    maxScore: 4,
    overallVerdict: isHinglish
      ? "Bahut accha attempt! Sirf 1 negative rule check karna hai—baaki bilkul board-ready hai."
      : "Great effort! Just watch one negative-article rule so you don't lose easy marks.",
    itemGrades: [
      {
        questionRef: "Q1 (Tu bois _____ eau minérale ?)",
        studentWritten: "de l'",
        isCorrect: true,
        marksAwarded: 1,
        maxMarks: 1,
        errorTags: [],
        teacherNote: isHinglish
          ? "Bilkul sahi! Vowel se pehle 'de l'' perfect lagaya."
          : "Spot on! Correct use of de l' before a vowel.",
        correctedAnswer: "Tu bois de l'eau minérale ?",
      },
      {
        questionRef: "Q2 (Je ne prends pas _____ café)",
        studentWritten: "du",
        isCorrect: false,
        marksAwarded: 0,
        maxMarks: 1,
        errorTags: ["grammar_rule"],
        teacherNote: isHinglish
          ? "Yahan CBSE teacher mark kaat lenge: 'ne...pas' negative sentence mein 'du' badalkar 'de' ho jaata hai."
          : "Marks deducted: In a negative sentence (ne...pas), 'du' must change to 'de'.",
        correctedAnswer: "Non, je ne prends pas de café le soir.",
      },
      {
        questionRef: "Q3 (Nous _____ prendre)",
        studentWritten: "prenons",
        isCorrect: true,
        marksAwarded: 1,
        maxMarks: 1,
        errorTags: [],
        teacherNote: isHinglish
          ? "Perfect! 'd' drop karna yaad rakha."
          : "Correct! Good job dropping the 'd' in prenons.",
        correctedAnswer: "Nous prenons le déjeuner ensemble.",
      },
      {
        questionRef: "Q4 (Culture: staple foods)",
        studentWritten: "le pain et le fromage",
        isCorrect: true,
        marksAwarded: 1,
        maxMarks: 1,
        errorTags: [],
        teacherNote: isHinglish
          ? "Full marks! Spelling aur articles dono exact hain."
          : "Full marks! Accurate spelling and articles.",
        correctedAnswer: "Le pain et le fromage.",
      },
    ],
    nextStepTip: isHinglish
      ? "Next 2 minutes mein bas 'ne...pas + de' ke 3 examples revise kar lo—Section C mein 2–3 marks pakke ho jayenge!"
      : "Spend 2 minutes revising the 'ne...pas -> de' rule—that alone saves 2–3 easy marks in Section C.",
  };
}
