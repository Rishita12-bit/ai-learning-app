"use client";

import Link from "next/link";
import React, { useState } from "react";
import { APP_CONFIG } from "@/lib/appConfig";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { QuotaStatus } from "@/lib/usageLimits";

interface AuthBarProps {
  cloudEnabled: boolean;
  userEmail: string | null;
  quota: QuotaStatus | null;
  onSignedOut: () => void;
}

export function AuthBar({
  cloudEnabled,
  userEmail,
  quota,
  onSignedOut,
}: AuthBarProps) {
  const [emailInput, setEmailInput] = useState("");
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!cloudEnabled) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 shadow-xs">
        <span>
          <strong className="text-slate-800">Local Mode Active</strong> —
          Chapters save in this browser. Add{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px]">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{" "}
          &amp;{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px]">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>{" "}
          in <code className="font-mono text-[11px]">.env.local</code> to enable
          Sign-In &amp; Cloud Sync.
        </span>
      </div>
    );
  }

  const handleGoogleSignIn = async () => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setBusy(true);
    setAuthNotice(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setAuthNotice(error.message);
      setBusy(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createBrowserSupabaseClient();
    if (!supabase || !emailInput.trim()) return;
    setBusy(true);
    setAuthNotice(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: emailInput.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setBusy(false);
    if (error) {
      setAuthNotice(error.message);
    } else {
      setAuthNotice("Magic login link sent! Check your email inbox.");
      setShowEmailForm(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setBusy(true);
    await supabase.auth.signOut();
    setBusy(false);
    onSignedOut();
  };

  if (userEmail) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-white px-4 py-2.5 text-xs shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-800">{userEmail}</span>
          {quota && (
            <>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-800">
                {quota.planTier === "free"
                  ? APP_CONFIG.paymentsEnabled
                    ? "Free Plan"
                    : "Free Beta"
                  : quota.planTier === "term_pass"
                  ? "Exam Term Pass"
                  : "Annual Pass"}
              </span>
              <span className="text-slate-600">
                Scans: <strong>{quota.scansUsed}</strong>/{quota.scansLimit} •
                Checks: <strong>{quota.checksUsed}</strong>/{quota.checksLimit}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {APP_CONFIG.paymentsEnabled && quota?.planTier === "free" && (
            <Link
              href="/pricing"
              className="rounded-lg bg-indigo-600 px-2.5 py-1 font-bold text-white hover:bg-indigo-700"
            >
              Upgrade
            </Link>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={handleSignOut}
            className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-50"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-medium text-slate-800">
          Sign in to scan your own textbook pages, save chapters to the cloud,
          and unlock live AI checking.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleSignIn}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Sign in with Google
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setShowEmailForm((prev) => !prev)}
            className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 font-bold text-indigo-700 hover:bg-indigo-50"
          >
            Email Link
          </button>
        </div>
      </div>

      {showEmailForm && (
        <form
          onSubmit={handleMagicLink}
          className="mt-3 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="email"
            required
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="parent@example.com"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-slate-900 px-3 py-1.5 font-bold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {busy ? "Sending..." : "Send Login Link"}
          </button>
        </form>
      )}

      {authNotice && (
        <p className="mt-2 font-medium text-indigo-900">{authNotice}</p>
      )}
    </div>
  );
}
