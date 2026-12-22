"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { APP_CONFIG } from "@/lib/appConfig";
import { LANGUAGE_CONFIG } from "@/lib/languages";
import { clearLocalAttempts, readLocalAttempts } from "@/lib/progressLocal";
import {
  computeProgressSummary,
  ProgressSummary,
} from "@/lib/progressUtils";
import { ChapterLesson } from "@/lib/schemas";

const CHAPTERS_STORAGE_KEY = "cbse_lang_saved_chapters_v2";

function readLocalChapters(): ChapterLesson[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CHAPTERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChapterLesson[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ProgressPage() {
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>("Loading...");
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      const localChapters = readLocalChapters();
      const localAttempts = readLocalAttempts();

      try {
        const res = await fetch("/api/progress");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.summary) {
            if (!active) return;
            const cloudSummary = data.summary as ProgressSummary;
            // Include local demo attempts if cloud attempts are still 0
            if (
              cloudSummary.totalAttempts === 0 &&
              localAttempts.length > 0
            ) {
              setSummary(
                computeProgressSummary(
                  localChapters.length > 0
                    ? localChapters
                    : Array.from({ length: cloudSummary.totalChapters }, () => ({})),
                  localAttempts
                )
              );
              setSourceLabel(
                `Signed in (${data.userEmail || "Account"}) • Showing local sample attempts until you grade a cloud chapter`
              );
            } else {
              setSummary(cloudSummary);
              setSourceLabel(`Synced to Cloud (${data.userEmail || "Account"})`);
            }
            return;
          }
        }
      } catch {
        // Fall back to local progress summary
      }

      if (!active) return;
      setSummary(computeProgressSummary(localChapters, localAttempts));
      setSourceLabel("This Browser (Local Practice History)");
    })();

    return () => {
      active = false;
    };
  }, []);

  const handleCopyWhatsApp = async () => {
    if (!summary) return;
    const topWeak =
      summary.weakSpots[0]?.label || "None yet — great accuracy!";
    const text = [
      `*${APP_CONFIG.name} — CBSE Exam Readiness Update*`,
      `Chapters Studied: ${summary.totalChapters} (French: ${summary.frenchChapters}, German: ${summary.germanChapters})`,
      `Practice Checks Completed: ${summary.totalAttempts}`,
      `Average Score: ${summary.averagePercent}%`,
      `Top Focus Area: ${topWeak}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhatsapp(true);
      setTimeout(() => setCopiedWhatsapp(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleClearLocal = () => {
    clearLocalAttempts();
    const localChapters = readLocalChapters();
    setSummary(computeProgressSummary(localChapters, []));
  };

  const maxTagCount = summary?.weakSpots[0]?.count || 1;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-800">
                {APP_CONFIG.name} • Parent Summary
              </span>
              <span className="text-xs text-slate-500">{sourceLabel}</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
              CBSE Exam-Readiness Progress
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Tracks chapters revised, practice scores, and exact grammar/accent
              mistakes before school exams.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {summary && summary.totalAttempts > 0 && (
              <button
                type="button"
                onClick={handleCopyWhatsApp}
                className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                {copiedWhatsapp
                  ? "Copied Summary ✓"
                  : "Copy WhatsApp Summary"}
              </button>
            )}
            <Link
              href="/"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              ← Back to App
            </Link>
          </div>
        </div>

        {/* Summary KPI Cards */}
        {summary && (
          <>
            <section className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">
                  Chapters Covered
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {summary.totalChapters}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  French: {summary.frenchChapters} • German:{" "}
                  {summary.germanChapters}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">
                  Practice Checks
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {summary.totalAttempts}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Typed &amp; notebook photo grades
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">
                  Average Accuracy
                </p>
                <p
                  className={`mt-1 text-2xl font-extrabold ${
                    summary.totalAttempts === 0
                      ? "text-slate-400"
                      : summary.averagePercent >= 75
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }`}
                >
                  {summary.totalAttempts === 0
                    ? "—"
                    : `${summary.averagePercent}%`}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Across all graded checks
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">
                  Top Focus Area
                </p>
                <p className="mt-1 text-sm font-bold text-indigo-800">
                  {summary.weakSpots[0]?.label || "No mistakes logged yet"}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {summary.weakSpots[0]
                    ? `Flagged ${summary.weakSpots[0].count}x`
                    : "Complete a quiz in Exam Prep"}
                </p>
              </div>
            </section>

            {/* Weak-Spot Breakdown */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                Where Marks Are Lost (Parent Coaching Guide)
              </h2>

              {summary.weakSpots.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  No mistake patterns recorded yet. Go to{" "}
                  <strong>3. Exam Prep</strong> on any chapter and click{" "}
                  <strong>Grade Typed Answers</strong> or{" "}
                  <strong>Grade Notebook Photo</strong> to start tracking
                  accuracy.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {summary.weakSpots.map((spot) => {
                    const widthPct = Math.max(
                      15,
                      Math.round((spot.count / maxTagCount) * 100)
                    );
                    return (
                      <div key={spot.tag} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900">
                            {spot.label}
                          </span>
                          <span className="font-semibold text-rose-700">
                            {spot.count} error{spot.count > 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-rose-500"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-600">{spot.tip}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Recent Attempts Timeline */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Recent Graded Practice Attempts
                </h2>
                {summary.totalAttempts > 0 &&
                  sourceLabel.startsWith("This Browser") && (
                    <button
                      type="button"
                      onClick={handleClearLocal}
                      className="text-xs font-semibold text-slate-500 hover:text-rose-600"
                    >
                      Clear Local History
                    </button>
                  )}
              </div>

              {summary.recentAttempts.length === 0 ? (
                <div className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                  No graded attempts yet. Open a chapter, switch to{" "}
                  <strong>3. Exam Prep</strong>, and run a check to see scores
                  appear here.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {summary.recentAttempts.map((att) => {
                    const pct =
                      att.maxScore > 0
                        ? Math.round((att.score / att.maxScore) * 100)
                        : 0;
                    const langLabel =
                      LANGUAGE_CONFIG[att.subjectLanguage || "french"].label;
                    return (
                      <div
                        key={att.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-slate-900">
                              {att.chapterTitle}
                            </span>
                            <span className="ml-2 text-slate-500">
                              ({langLabel} • Class {att.gradeLevel} •{" "}
                              {att.mode === "notebook_photo"
                                ? "Notebook Photo"
                                : att.mode === "demo"
                                ? "Sample Check"
                                : "Typed"}
                              )
                            </span>
                          </div>
                          <span
                            className={`rounded-lg px-2.5 py-1 font-extrabold ${
                              pct >= 75
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {att.score} / {att.maxScore} ({pct}%)
                          </span>
                        </div>
                        {att.overallVerdict && (
                          <p className="mt-1.5 text-slate-700">
                            {att.overallVerdict}
                          </p>
                        )}
                        {att.nextStepTip && (
                          <p className="mt-1 text-indigo-800">
                            <strong>Tip:</strong> {att.nextStepTip}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
