"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AuthBar } from "@/components/AuthBar";
import { ExamPracticePanel } from "@/components/ExamPracticePanel";
import { LessonReader } from "@/components/LessonReader";
import { APP_CONFIG } from "@/lib/appConfig";
import {
  CompressedImageResult,
  compressImageFile,
} from "@/lib/imageCompression";
import { LANGUAGE_CONFIG, SubjectLanguage } from "@/lib/languages";
import {
  ChapterLesson,
  ExplanationLanguage,
  GradeLevel,
} from "@/lib/schemas";
import type { QuotaStatus } from "@/lib/usageLimits";

type ActiveTab = "scan" | "lesson" | "practice";

const STORAGE_KEY = "cbse_lang_saved_chapters_v2";
const STORAGE_EVENT = "cbse_lang_storage_updated";

function subscribeChapters(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(STORAGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(STORAGE_EVENT, handler);
  };
}

function getChaptersSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return localStorage.getItem(STORAGE_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function getChaptersServerSnapshot(): string {
  return "[]";
}

function writeChaptersToStorage(chapters: ChapterLesson[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chapters));
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("scan");
  const [subjectLanguage, setSubjectLanguage] =
    useState<SubjectLanguage>("french");
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>(7);
  const [explanationLanguage, setExplanationLanguage] =
    useState<ExplanationLanguage>("hinglish");

  const [selectedImages, setSelectedImages] = useState<CompressedImageResult[]>(
    []
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modeBanner, setModeBanner] = useState<string | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(
    null
  );

  // Cloud Auth + Quota + Cloud Chapters State (when Supabase env vars are configured)
  const [cloudEnabled, setCloudEnabled] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [quota, setQuota] = useState<QuotaStatus | null>(null);
  const [cloudChapters, setCloudChapters] = useState<ChapterLesson[]>([]);

  const langConfig = LANGUAGE_CONFIG[subjectLanguage];

  const rawLocalChapters = useSyncExternalStore(
    subscribeChapters,
    getChaptersSnapshot,
    getChaptersServerSnapshot
  );

  const localChapters = useMemo(() => {
    try {
      const parsed = JSON.parse(rawLocalChapters) as ChapterLesson[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawLocalChapters]);

  const loadCloudState = async () => {
    try {
      const usageRes = await fetch("/api/usage");
      if (!usageRes.ok) return;
      const usageData = await usageRes.json();

      setCloudEnabled(Boolean(usageData.cloudEnabled));
      if (usageData.authenticated && usageData.user) {
        setUserEmail(usageData.user.email ?? "Signed in");
        setQuota(usageData.quota ?? null);

        const chRes = await fetch("/api/chapters");
        if (chRes.ok) {
          const chData = await chRes.json();
          if (Array.isArray(chData.chapters)) {
            setCloudChapters(chData.chapters);
          }
        }
      } else {
        setUserEmail(null);
        setQuota(null);
        setCloudChapters([]);
      }
    } catch {
      // Fall back silently to local mode
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      if (!active) return;
      await loadCloudState();
    })();
    return () => {
      active = false;
    };
  }, []);

  // Combine cloud chapters (when signed in) with local demo/fallback chapters
  const savedChapters = useMemo(() => {
    if (cloudEnabled && userEmail) {
      const merged = [...cloudChapters];
      for (const localItem of localChapters) {
        if (!merged.some((c) => c.id === localItem.id)) {
          merged.push(localItem);
        }
      }
      return merged;
    }
    return localChapters;
  }, [cloudEnabled, userEmail, cloudChapters, localChapters]);

  const activeLesson = useMemo(() => {
    if (savedChapters.length === 0) return null;
    if (selectedChapterId) {
      return (
        savedChapters.find((item) => item.id === selectedChapterId) ??
        savedChapters[0]
      );
    }
    return savedChapters[0];
  }, [savedChapters, selectedChapterId]);

  const persistChapterLocally = (lesson: ChapterLesson) => {
    const filtered = localChapters.filter((item) => item.id !== lesson.id);
    const next = [lesson, ...filtered].slice(0, 15);
    writeChaptersToStorage(next);
    setSelectedChapterId(lesson.id);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    if (files.length === 0) return;

    setErrorMsg(null);
    try {
      const compressedList = await Promise.all(
        files.map((file) => compressImageFile(file, 1400, 0.8))
      );
      setSelectedImages((prev) => [...prev, ...compressedList].slice(0, 5));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not process selected images."
      );
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAnalyze = async (useDemo: boolean) => {
    if (!useDemo && selectedImages.length === 0) {
      setErrorMsg(
        `Please upload 1–5 photos of your ${langConfig.label} textbook chapter first, or click '${langConfig.sampleButtonLabel}'.`
      );
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    setModeBanner(null);

    try {
      const response = await fetch("/api/analyze-chapter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: useDemo
            ? []
            : selectedImages.map((img) => ({
                mimeType: img.mimeType,
                base64: img.base64,
              })),
          subjectLanguage,
          gradeLevel,
          explanationLanguage,
          useDemo,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.quota) {
          setQuota(data.quota as QuotaStatus);
        }
        throw new Error(data.error || "Could not analyze chapter.");
      }

      const lesson = data.lesson as ChapterLesson;
      if (data.quota) {
        setQuota(data.quota as QuotaStatus);
      }

      if (cloudEnabled && userEmail && !useDemo) {
        setCloudChapters((prev) => [
          lesson,
          ...prev.filter((c) => c.id !== lesson.id),
        ]);
        setSelectedChapterId(lesson.id);
      } else {
        persistChapterLocally(lesson);
      }

      setActiveTab("lesson");

      if (data.mode === "demo_fallback_no_api_key") {
        setModeBanner(
          `No GEMINI_API_KEY found in .env.local — loaded the sample Class 7 ${langConfig.label} chapter.`
        );
      } else if (data.mode === "demo") {
        setModeBanner(
          `Loaded sample CBSE Class 7 ${langConfig.label} chapter.`
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Chapter analysis failed."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const deleteSavedChapter = async (ch: ChapterLesson) => {
    if (cloudEnabled && userEmail && !ch.isDemo) {
      await fetch(`/api/chapters?id=${encodeURIComponent(ch.id)}`, {
        method: "DELETE",
      });
      setCloudChapters((prev) => prev.filter((item) => item.id !== ch.id));
    }

    const nextLocal = localChapters.filter((item) => item.id !== ch.id);
    writeChaptersToStorage(nextLocal);
    if (selectedChapterId === ch.id) {
      setSelectedChapterId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Top Navbar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-indigo-600 px-2 py-0.5 text-xs font-extrabold text-white">
                {APP_CONFIG.badge}
              </span>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                {APP_CONFIG.name}
              </h1>
              <Link
                href="/progress"
                className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
              >
                Progress
              </Link>
              {APP_CONFIG.paymentsEnabled && (
                <Link
                  href="/pricing"
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100"
                >
                  Exam Passes
                </Link>
              )}
            </div>
            <p className="text-xs text-slate-500">{APP_CONFIG.tagline}</p>
          </div>

          <nav className="flex gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("scan")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === "scan"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              1. Scan Book
            </button>
            <button
              type="button"
              disabled={!activeLesson}
              onClick={() => setActiveTab("lesson")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:opacity-40 ${
                activeTab === "lesson"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              2. Lesson &amp; Audio
            </button>
            <button
              type="button"
              disabled={!activeLesson}
              onClick={() => setActiveTab("practice")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:opacity-40 ${
                activeTab === "practice"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              3. Exam Prep
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6">
        <AuthBar
          cloudEnabled={cloudEnabled}
          userEmail={userEmail}
          quota={quota}
          onSignedOut={() => {
            setUserEmail(null);
            setQuota(null);
            setCloudChapters([]);
          }}
        />

        {modeBanner && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
            {modeBanner}
          </div>
        )}

        {activeTab === "scan" && (
          <div className="space-y-6">
            {/* Scan Card */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Upload Your School Textbook Chapter
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Works with <em>{langConfig.sampleBooksHint}</em> &amp; workbook.
              </p>

              {/* Language, Class & Explanation Selectors */}
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
                    Language Subject
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(["french", "german"] as SubjectLanguage[]).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setSubjectLanguage(lang)}
                        className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                          subjectLanguage === lang
                            ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {LANGUAGE_CONFIG[lang].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
                    Your Class
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {([6, 7, 8] as GradeLevel[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGradeLevel(g)}
                        className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                          gradeLevel === g
                            ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        Class {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
                    Explain In
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setExplanationLanguage("hinglish")}
                      className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                        explanationLanguage === "hinglish"
                          ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Hinglish
                    </button>
                    <button
                      type="button"
                      onClick={() => setExplanationLanguage("english")}
                      className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                        explanationLanguage === "english"
                          ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>
              </div>

              {/* Photo Drop / Camera Input */}
              <div className="mt-5">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 px-4 py-7 text-center transition hover:border-indigo-400 hover:bg-indigo-50/70">
                  <span className="text-sm font-bold text-indigo-800">
                    Tap to Snap or Upload {langConfig.label} Chapter Pages (1–5
                    photos)
                  </span>
                  <span className="mt-1 text-xs text-slate-600">
                    Tip: Keep pages flat in bright light. Include dialogue +
                    grammar box + culture box.
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Image Previews */}
              {selectedImages.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {selectedImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.previewUrl}
                        alt={`Page ${idx + 1}`}
                        className="h-28 w-full object-cover"
                      />
                      <div className="flex items-center justify-between bg-white px-2 py-1 text-[10px] text-slate-600">
                        <span>
                          {img.compressedKb}KB (was {img.originalKb}KB)
                        </span>
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="font-bold text-rose-600"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {errorMsg && (
                <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-800">
                  {errorMsg}
                </p>
              )}

              {/* Action Buttons */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleAnalyze(false)}
                  className="flex-1 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isAnalyzing
                    ? `Reading ${langConfig.label} Chapter & Building Lesson...`
                    : `Teach Me This ${langConfig.label} Chapter`}
                </button>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleAnalyze(true)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  {langConfig.sampleButtonLabel}
                </button>
              </div>
            </section>

            {/* Saved Chapters Library (Flow 4) */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  My Saved Chapters (Exam Revision Library)
                </h3>
                <span className="text-xs text-slate-500">
                  {savedChapters.length}{" "}
                  {cloudEnabled && userEmail ? "synced" : "saved locally"}
                </span>
              </div>

              {savedChapters.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  No chapters saved yet. Scan a French or German chapter or load
                  a sample chapter above to save it for exam revision.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {savedChapters.map((ch) => (
                    <div
                      key={ch.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {ch.chapterTitle}
                        </p>
                        <p className="text-xs text-slate-500">
                          {LANGUAGE_CONFIG[ch.subjectLanguage || "french"].label}{" "}
                          • Class {ch.gradeLevel} •{" "}
                          {ch.explanationLanguage === "hinglish"
                            ? "Hinglish"
                            : "English"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChapterId(ch.id);
                            setActiveTab("lesson");
                          }}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSavedChapter(ch)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === "lesson" && activeLesson && (
          <LessonReader
            lesson={activeLesson}
            onGoToPractice={() => setActiveTab("practice")}
          />
        )}

        {activeTab === "practice" && activeLesson && (
          <ExamPracticePanel
            lesson={activeLesson}
            onQuotaUpdate={(nextQuota) => setQuota(nextQuota)}
          />
        )}
      </main>
    </div>
  );
}
