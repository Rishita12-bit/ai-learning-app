# FrenchSetu — CBSE Class 6–8 French Chapter Tutor (MVP)

Mobile-first Next.js prototype designed for Indian CBSE middle-school students using private publisher French textbooks (*Apprenons le français*, *Mon Passeport*, *Enchanté*, etc.).

## Features Included
1. **Snap Textbook Chapter (1–5 pages)** with client-side image compression (`src/lib/imageCompression.ts`) and Class 6/7/8 + English/Hinglish selectors.
2. **2-Step Grounded AI Pipeline** (`src/lib/prompts.ts`, `src/lib/schemas.ts`, `src/app/api/analyze-chapter/route.ts`):
   - Step 1: Extracts verbatim French dialogues, grammar boxes, culture facts, and exercises (ignoring handwritten pencil fills).
   - Step 2: Generates line-by-line explanations, grammar tables with Indian-school exam tricks, and CBSE Sections A–D practice questions.
3. **French Audio Pronunciation** (`src/lib/speech.ts`) with Normal (`1x`) and Slow (`0.72x`) speeds via Web Speech API.
4. **CBSE Exam Prep & Strict Notebook Grader** (`src/app/api/grade-notebook/route.ts`):
   - Clickable French accent keyboard (`é è ê à ç î ô ù...`)
   - Supports typed answers or handwritten notebook photo upload
   - Checks strictly for French accents, gender agreement, and verb endings.
5. **Demo Mode Included**: Works immediately even without an API key using the built-in sample Class 7 chapter (`src/lib/demoData.ts`).

## Getting Started

```bash
# 1. Copy env file and optionally add your Gemini API key
cp .env.example .env.local

# 2. Run dev server
npm run dev
```

Open `http://localhost:3000` in your browser.
