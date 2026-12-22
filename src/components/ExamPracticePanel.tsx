"use client";

import Link from "next/link";
import React, { useRef, useState } from "react";
import { compressImageFile } from "@/lib/imageCompression";
import { LANGUAGE_CONFIG } from "@/lib/languages";
import { saveLocalAttempt } from "@/lib/progressLocal";
import {
  ChapterLesson,
  NotebookGradeResult,
  PracticeQuestion,
} from "@/lib/schemas";
import type { QuotaStatus } from "@/lib/usageLimits";
import { SpecialCharBar } from "./SpecialCharBar";

interface ExamPracticePanelProps {
  lesson: ChapterLesson;
  onQuotaUpdate?: (quota: QuotaStatus) => void;
}

export function ExamPracticePanel({
  lesson,
  onQuotaUpdate,
}: ExamPracticePanelProps) {
  const { examPractice } = lesson;
  const langConfig = LANGUAGE_CONFIG[lesson.subjectLanguage || "french"];

  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>(
    {}
  );
  const [revealedAnswers, setRevealedAnswers] = useState<
    Record<string, boolean>
  >({});
  const [typedAnswers, setTypedAnswers] = useState<Record<string, string>>({});
  const [activeInputId, setActiveInputId] = useState<string>("c1");
  const inputRefs = useRef<
    Record<string, HTMLInputElement | HTMLTextAreaElement | null>
  >({});

  const [notebookPhoto, setNotebookPhoto] = useState<{
    mimeType: string;
    base64: string;
    previewUrl: string;
    compressedKb: number;
  } | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [gradeResult, setGradeResult] = useState<NotebookGradeResult | null>(
    null
  );
  const [gradeModeNotice, setGradeModeNotice] = useState<string | null>(null);

  const toggleHint = (id: string) =>
    setRevealedHints((prev) => ({ ...prev, [id]: !prev[id] }));
  const toggleAnswer = (id: string) =>
    setRevealedAnswers((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleInsertSpecialChar = (char: string) => {
    const el = inputRefs.current[activeInputId];
    const currentVal = typedAnswers[activeInputId] || "";
    if (!el) {
      setTypedAnswers((prev) => ({
        ...prev,
        [activeInputId]: currentVal + char,
      }));
      return;
    }

    const start = el.selectionStart ?? currentVal.length;
    const end = el.selectionEnd ?? currentVal.length;
    const nextVal =
      currentVal.slice(0, start) + char + currentVal.slice(end);
    setTypedAnswers((prev) => ({ ...prev, [activeInputId]: nextVal }));

    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    });
  };

  const handleNotebookFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setGradeError(null);
    try {
      const compressed = await compressImageFile(file, 1400, 0.82);
      setNotebookPhoto(compressed);
    } catch (err) {
      setGradeError(
        err instanceof Error ? err.message : "Could not process photo."
      );
    }
  };

  const allQuestionsContext = [
    ...examPractice.sectionA_comprehension.questions.map((q) => ({
      prompt: `Section A (${q.id}): ${q.prompt}`,
      modelAnswer: q.modelAnswer,
    })),
    {
      prompt: `Section B (Writing): ${examPractice.sectionB_expression.prompt}`,
      modelAnswer: examPractice.sectionB_expression.modelAnswer,
    },
    ...examPractice.sectionC_grammar.map((q) => ({
      prompt: `Section C (${q.id}): ${q.instruction || ""} ${q.prompt}`,
      modelAnswer: q.modelAnswer,
    })),
    ...examPractice.sectionD_culture.map((q) => ({
      prompt: `Section D (${q.id}): ${q.prompt}`,
      modelAnswer: q.modelAnswer,
    })),
  ];

  const handleGrade = async (mode: "typed" | "photo" | "demo") => {
    setIsGrading(true);
    setGradeError(null);
    setGradeModeNotice(null);

    try {
      const typedSummary = Object.entries(typedAnswers)
        .filter(([, val]) => val.trim().length > 0)
        .map(([id, val]) => `${id}: ${val.trim()}`)
        .join("\n");

      const response = await fetch("/api/grade-notebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: lesson.id,
          subjectLanguage: lesson.subjectLanguage,
          gradeLevel: lesson.gradeLevel,
          explanationLanguage: lesson.explanationLanguage,
          questionsContext: allQuestionsContext,
          typedAnswersText: mode === "typed" ? typedSummary : undefined,
          notebookImage:
            mode === "photo" && notebookPhoto
              ? {
                  mimeType: notebookPhoto.mimeType,
                  base64: notebookPhoto.base64,
                }
              : undefined,
          useDemo: mode === "demo",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Grading failed.");
      }

      setGradeResult(data.result);
      saveLocalAttempt({
        lesson,
        mode: mode === "photo" ? "notebook_photo" : mode,
        result: data.result as NotebookGradeResult,
      });
      if (data.quota && onQuotaUpdate) {
        onQuotaUpdate(data.quota as QuotaStatus);
      }
      if (data.mode === "demo_fallback_no_api_key") {
        setGradeModeNotice(
          "Running in Demo Grading Mode (add GEMINI_API_KEY in .env.local for live AI checking of your exact answers)."
        );
      } else if (data.mode === "demo") {
        setGradeModeNotice(
          `Showing sample CBSE ${langConfig.label} Teacher grading report.`
        );
      }
    } catch (err) {
      setGradeError(
        err instanceof Error ? err.message : "Could not grade answers."
      );
    } finally {
      setIsGrading(false);
    }
  };

  const renderQuestionRow = (q: PracticeQuestion, badge: string) => (
    <div
      key={q.id}
      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
          {badge}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => toggleHint(q.id)}
            className="text-xs font-semibold text-amber-700 hover:underline"
          >
            {revealedHints[q.id] ? "Hide Hint" : "Show Hint"}
          </button>
          <button
            type="button"
            onClick={() => toggleAnswer(q.id)}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            {revealedAnswers[q.id] ? "Hide Answer" : "Check Answer"}
          </button>
        </div>
      </div>

      {q.instruction && (
        <p className="mt-1 text-xs font-medium text-slate-600">
          {q.instruction}
        </p>
      )}
      <p className="mt-1 text-sm font-semibold text-slate-900">{q.prompt}</p>

      <input
        ref={(el) => {
          inputRefs.current[q.id] = el;
        }}
        type="text"
        value={typedAnswers[q.id] || ""}
        onFocus={() => setActiveInputId(q.id)}
        onChange={(e) =>
          setTypedAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
        }
        placeholder={langConfig.answerPlaceholder}
        className="mt-2.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
      />

      {revealedHints[q.id] && (
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <strong>Hint:</strong> {q.hint}
        </p>
      )}
      {revealedAnswers[q.id] && (
        <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          <strong>Model Answer:</strong> {q.modelAnswer}
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Sticky Language Special Character Helper */}
      <div className="sticky top-2 z-10 shadow-xs">
        <SpecialCharBar
          label={langConfig.specialCharsLabel}
          chars={langConfig.specialChars}
          onInsert={handleInsertSpecialChar}
        />
      </div>

      {/* Section A: Reading Comprehension */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            {langConfig.sectionTitles.sectionA}
          </h3>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            10–15 Marks Pattern
          </span>
        </div>

        <blockquote className="mt-3 rounded-xl border-l-4 border-indigo-500 bg-indigo-50/50 p-3.5 text-sm leading-relaxed text-slate-800">
          {examPractice.sectionA_comprehension.passageText}
        </blockquote>

        <div className="mt-4 space-y-3">
          {examPractice.sectionA_comprehension.questions.map((q, idx) =>
            renderQuestionRow(q, `Q${idx + 1}`)
          )}
        </div>
      </section>

      {/* Section C: Grammar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            {langConfig.sectionTitles.sectionC}
          </h3>
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
            25–30 Marks Pattern
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {examPractice.sectionC_grammar.map((q, idx) =>
            renderQuestionRow(q, `Grammar Q${idx + 1}`)
          )}
        </div>
      </section>

      {/* Section B: Writing */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            {langConfig.sectionTitles.sectionB}
          </h3>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {examPractice.sectionB_expression.wordLimitHint}
          </span>
        </div>

        <p className="mt-2.5 text-sm font-semibold text-slate-900">
          {examPractice.sectionB_expression.prompt}
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="text-xs font-medium text-slate-500">Clues:</span>
          {examPractice.sectionB_expression.guidedClues.map((clue, idx) => (
            <span
              key={idx}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
            >
              {clue}
            </span>
          ))}
        </div>

        <textarea
          ref={(el) => {
            inputRefs.current["sectionB"] = el;
          }}
          rows={4}
          value={typedAnswers["sectionB"] || ""}
          onFocus={() => setActiveInputId("sectionB")}
          onChange={(e) =>
            setTypedAnswers((prev) => ({ ...prev, sectionB: e.target.value }))
          }
          placeholder={`Write your ${langConfig.label} sentences here...`}
          className="mt-3 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        />

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => toggleAnswer("sectionB")}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            {revealedAnswers["sectionB"]
              ? "Hide Model Answer"
              : "See Model Answer"}
          </button>
        </div>

        {revealedAnswers["sectionB"] && (
          <p className="mt-2 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
            <strong>Model Answer:</strong>{" "}
            {examPractice.sectionB_expression.modelAnswer}
          </p>
        )}
      </section>

      {/* Section D: Culture / Landeskunde */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-base font-bold text-slate-900">
          {langConfig.sectionTitles.sectionD}
        </h3>
        <div className="mt-3 space-y-3">
          {examPractice.sectionD_culture.map((q, idx) =>
            renderQuestionRow(q, `Culture Q${idx + 1}`)
          )}
        </div>
      </section>

      {/* Strict CBSE Teacher Grader (Typed OR Notebook Photo) */}
      <section className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-5">
        <h3 className="text-base font-bold text-slate-900">
          Strict CBSE {langConfig.label} Teacher Checker (
          {langConfig.strictChecksLabel})
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Either grade what you typed above, OR write answers in your physical
          notebook and upload a photo—just like school exams.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50">
            <span>
              {notebookPhoto
                ? `Photo Ready (${notebookPhoto.compressedKb} KB)`
                : "Upload Notebook Photo"}
            </span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleNotebookFileChange}
              className="hidden"
            />
          </label>

          <button
            type="button"
            disabled={isGrading}
            onClick={() => handleGrade("typed")}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {isGrading ? "Checking..." : "Grade Typed Answers"}
          </button>

          {notebookPhoto && (
            <button
              type="button"
              disabled={isGrading}
              onClick={() => handleGrade("photo")}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {isGrading ? "Reading Handwriting..." : "Grade Notebook Photo"}
            </button>
          )}

          <button
            type="button"
            disabled={isGrading}
            onClick={() => handleGrade("demo")}
            className="rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
          >
            Preview Sample Grading
          </button>
        </div>

        {notebookPhoto && (
          <div className="mt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={notebookPhoto.previewUrl}
              alt="Uploaded notebook preview"
              className="max-h-48 rounded-xl border border-slate-200 object-contain"
            />
          </div>
        )}

        {gradeError && (
          <p className="mt-3 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-800">
            {gradeError}
          </p>
        )}

        {gradeModeNotice && (
          <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-900">
            {gradeModeNotice}
          </p>
        )}

        {gradeResult && (
          <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Teacher Feedback
                </p>
                <p className="text-sm font-medium text-slate-800">
                  {gradeResult.overallVerdict}
                </p>
              </div>
              <div className="rounded-xl bg-indigo-600 px-3.5 py-2 text-center text-white">
                <span className="text-lg font-extrabold">
                  {gradeResult.score} / {gradeResult.maxScore}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {gradeResult.itemGrades.map((item, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3 text-xs ${
                    item.isCorrect
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-rose-200 bg-rose-50/50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      {item.questionRef}
                    </span>
                    <span className="font-bold text-slate-800">
                      {item.marksAwarded}/{item.maxMarks} marks
                    </span>
                  </div>
                  <p className="mt-1 text-slate-700">
                    <strong>You wrote:</strong> {item.studentWritten}
                  </p>
                  <p className="mt-1 text-slate-800">{item.teacherNote}</p>
                  {!item.isCorrect && (
                    <p className="mt-1 font-semibold text-emerald-900">
                      Correct {langConfig.label}: {item.correctedAnswer}
                    </p>
                  )}
                  {item.errorTags.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {item.errorTags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-indigo-50 p-3 text-xs text-indigo-950">
              <span>
                <strong>Next 2-Minute Revision Tip:</strong>{" "}
                {gradeResult.nextStepTip}
              </span>
              <Link
                href="/progress"
                className="shrink-0 font-bold text-indigo-700 underline hover:text-indigo-900"
              >
                View Parent Progress →
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
