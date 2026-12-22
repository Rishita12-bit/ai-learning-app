"use client";

import Link from "next/link";
import Script from "next/script";
import React, { useEffect, useState } from "react";
import { APP_CONFIG, PaidPlanId, PRICING_PLANS } from "@/lib/appConfig";
import type { QuotaStatus } from "@/lib/usageLimits";

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { email?: string };
  theme?: { color?: string };
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => {
      open: () => void;
    };
  }
}

export default function PricingPage() {
  const [quota, setQuota] = useState<QuotaStatus | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<PaidPlanId | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "info" | "error";
    text: string;
  } | null>(null);

  const refreshUsage = async () => {
    try {
      const res = await fetch("/api/usage");
      if (!res.ok) return;
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setQuota(data.quota ?? null);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/usage");
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!active) return;
        setAuthenticated(Boolean(data.authenticated));
        setQuota(data.quota ?? null);
      } catch {
        // Ignore
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleCheckout = async (planId: PaidPlanId) => {
    setLoadingPlan(planId);
    setStatusMessage(null);

    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setStatusMessage({
          type: orderRes.status === 503 ? "info" : "error",
          text: orderData.error || "Could not start payment.",
        });
        setLoadingPlan(null);
        return;
      }

      if (!window.Razorpay) {
        setStatusMessage({
          type: "error",
          text: "Razorpay Checkout script is still loading. Please try again in a second.",
        });
        setLoadingPlan(null);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency,
        name: APP_CONFIG.name,
        description: orderData.planName,
        order_id: orderData.orderId,
        prefill: { email: orderData.userEmail || "" },
        theme: { color: "#4f46e5" },
        handler: async (paymentResp) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(paymentResp),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            setStatusMessage({
              type: "error",
              text: verifyData.error || "Payment verification failed.",
            });
          } else {
            setStatusMessage({
              type: "success",
              text: `Payment verified! Your ${orderData.planName} is now active.`,
            });
            await refreshUsage();
          }
          setLoadingPlan(null);
        },
      });

      rzp.open();
      setLoadingPlan(null);
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Payment failed to start.",
      });
      setLoadingPlan(null);
    }
  };

  if (!APP_CONFIG.paymentsEnabled) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
            {APP_CONFIG.name} • Free Beta
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
            100% Free for CBSE Class 6–8 Students Right Now
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {APP_CONFIG.name} is currently free while we help CBSE students
            prepare for French &amp; German school exams. To keep the AI fast for
            everyone, each signed-in account includes:
          </p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <span className="font-bold text-emerald-600">✓</span>
              <span>
                Up to <strong>{APP_CONFIG.freeLimits.chapterScans}</strong>{" "}
                textbook chapter scans every 30 days
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-emerald-600">✓</span>
              <span>
                Up to <strong>{APP_CONFIG.freeLimits.notebookChecks}</strong>{" "}
                AI answer &amp; notebook photo checks every 30 days
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-emerald-600">✓</span>
              <span>
                Unlimited revision of saved chapters, audio, and Parent Progress
                tracking
              </span>
            </li>
          </ul>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Start Studying Free →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />

      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-800">
              {APP_CONFIG.name} • {APP_CONFIG.badge}
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
              Simple Exam Passes for CBSE Parents
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Pay once via UPI, Card, or NetBanking—no messy monthly auto-debits.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            ← Back to App
          </Link>
        </div>

        {authenticated && quota && (
          <div className="rounded-xl border border-indigo-100 bg-white px-4 py-2.5 text-xs text-slate-700 shadow-xs">
            Current Active Plan:{" "}
            <strong className="text-indigo-700">
              {quota.planTier === "free"
                ? "Free Starter"
                : quota.planTier === "term_pass"
                ? "Exam Term Pass"
                : "Annual All-Year Pass"}
            </strong>
            {quota.planExpiresAt && (
              <span className="ml-2 text-slate-500">
                (Valid until{" "}
                {new Date(quota.planExpiresAt).toLocaleDateString("en-IN")})
              </span>
            )}
          </div>
        )}

        {statusMessage && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs font-medium ${
              statusMessage.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : statusMessage.type === "info"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const isCurrent =
              (authenticated && quota?.planTier === plan.id) ||
              (!authenticated && plan.id === "free");

            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs ${
                  plan.id === "term_pass"
                    ? "border-indigo-500 ring-2 ring-indigo-100"
                    : "border-slate-200"
                }`}
              >
                <div>
                  {plan.badge && (
                    <span className="mb-2 inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                      {plan.badge}
                    </span>
                  )}
                  <h2 className="text-lg font-bold text-slate-900">
                    {plan.name}
                  </h2>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {plan.priceInr}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    {plan.billingNote}
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-slate-700">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-bold text-emerald-600">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  {plan.id === "free" ? (
                    <Link
                      href="/"
                      className="block w-full rounded-xl bg-slate-900 py-2.5 text-center text-xs font-bold text-white hover:bg-slate-800"
                    >
                      {isCurrent ? "Current Plan — Open App" : "Start Free Now"}
                    </Link>
                  ) : isCurrent ? (
                    <div className="w-full rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-center text-xs font-bold text-emerald-800">
                      Active on Your Account ✓
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={loadingPlan !== null}
                      onClick={() => handleCheckout(plan.id as PaidPlanId)}
                      className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {loadingPlan === plan.id
                        ? "Starting Razorpay..."
                        : plan.ctaLabel}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
