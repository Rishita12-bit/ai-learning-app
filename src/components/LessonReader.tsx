"use client";

import React, { useState } from "react";
import { LANGUAGE_CONFIG } from "@/lib/languages";
import { ChapterLesson } from "@/lib/schemas";
import { speakLanguageText, stopSpeech } from "@/lib/speech";

interface LessonReaderProps {
  lesson: ChapterLesson;
  onGoToPractice: () => void;
}

export function LessonReader({ lesson, onGoToPractice }: LessonReaderProps) {
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [expandedWordLine, setExpandedWordLine] = useState<number | null>(0);
  const langConfig = LANGUAGE_CONFIG[lesson.subjectLanguage || "french"];

  const handleSpeak = (text: string, index: number, speed: 1 | 0.72) => {
    if (speakingIndex === index) {
      stopSpeech();
      setSpeakingIndex(null);
      return;
    }
    setSpeakingIndex(index);
    const ok = speakLanguageText(text, langConfig.ttsLang, speed, () =>
      setSpeakingIndex(null)
    );
    if (!ok) {
      setSpeakingIndex(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + 30-Sec Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-indigo-800">
            CBSE Class {lesson.gradeLevel} • {langConfig.label}
          </span>
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">
            {lesson.explanationLanguage === "hinglish"
              ? "Hinglish Mode"
              : "English Mode"}
          </span>
          {lesson.isDemo && (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">
              Sample Chapter
            </span>
          )}
        </div>

        <h2 className="mt-3 text-xl font-bold text-slate-900">
          {lesson.chapterTitle}
        </h2>

        <div className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
          <span className="font-semibold text-slate-900">
            30-Second Summary:{" "}
          </span>
          {lesson.summary30Sec}
        </div>
      </section>

      {/* Line-by-Line Reader */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            1. Line-by-Line Chapter Walkthrough
          </h3>
          <span className="text-xs text-slate-500">
            Tap Listen for {langConfig.label} audio
          </span>
        </div>

        {lesson.lines.map((line, idx) => {
          const isOpen = expandedWordLine === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1">
                  {line.speaker && (
                    <span className="mb-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {line.speaker}
                    </span>
                  )}
                  <p className="text-base font-semibold leading-snug text-slate-900">
                    {line.targetText}
                  </p>
                  <p className="mt-1.5 text-sm text-indigo-900/90">
                    {line.translation}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSpeak(line.targetText, idx, 1)}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    {speakingIndex === idx ? "Stop" : "Listen 1x"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSpeak(line.targetText, idx, 0.72)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    title="Slow pronunciation for learners"
                  >
                    0.72x Slow
                  </button>
                </div>
              </div>

              {(line.wordBreakdown.length > 0 || line.pronunciationTip) && (
                <div className="mt-3 border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setExpandedWordLine(isOpen ? null : idx)}
                    className="text-xs font-semibold text-slate-600 hover:text-indigo-700"
                  >
                    {isOpen
                      ? "Hide word meanings & pronunciation tip ▲"
                      : "Show word meanings & pronunciation tip ▼"}
                  </button>

                  {isOpen && (
                    <div className="mt-2.5 space-y-2.5">
                      {line.wordBreakdown.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {line.wordBreakdown.map((wb, wIdx) => (
                            <span
                              key={wIdx}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                            >
                              <strong className="text-slate-900">
                                {wb.word}
                              </strong>{" "}
                              = {wb.meaning}
                            </span>
                          ))}
                        </div>
                      )}
                      {line.pronunciationTip && (
                        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                          <strong>Pronunciation Tip:</strong>{" "}
                          {line.pronunciationTip}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Grammar Made Simple */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900">
          2. Grammar Made Simple (Section C Focus)
        </h3>

        {lesson.grammarTopics.map((topic, tIdx) => (
          <div
            key={tIdx}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <h4 className="text-base font-bold text-slate-900">
              {topic.topicTitle}
            </h4>
            <p className="mt-1.5 text-sm text-slate-700">
              {topic.simpleExplanation}
            </p>

            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-950">
              <strong>Exam Trick:</strong> {topic.indianSchoolTrick}
            </div>

            {topic.tableRows.length > 0 && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                      <th className="px-3 py-2">Form / Rule</th>
                      <th className="px-3 py-2">{langConfig.label}</th>
                      <th className="px-3 py-2">Meaning / Example</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topic.tableRows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-b border-slate-100 last:border-none"
                      >
                        <td className="px-3 py-2 font-medium text-slate-700">
                          {row.label}
                        </td>
                        <td className="px-3 py-2 font-bold text-indigo-800">
                          {row.targetForm}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {row.englishMeaning}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {topic.examples.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {topic.examples.map((ex, eIdx) => (
                  <div
                    key={eIdx}
                    className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700"
                  >
                    <span className="font-semibold text-slate-900">
                      {ex.targetText}
                    </span>{" "}
                    — {ex.translation}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Culture / Landeskunde */}
      {lesson.cultureNotes.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-lg font-bold text-slate-900">
            3. {langConfig.sectionTitles.sectionD}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {lesson.cultureNotes.map((note, cIdx) => (
              <div
                key={cIdx}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <p className="text-sm text-slate-800">{note.fact}</p>
                <p className="mt-2 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-900">
                  {note.examQuestionHint}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA to Exam Practice */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onGoToPractice}
          className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
        >
          Practice CBSE Sections A–D &amp; Check Notebook →
        </button>
      </div>
    </div>
  );
}
