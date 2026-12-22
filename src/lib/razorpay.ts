import crypto from "node:crypto";
import { PAID_PLAN_CATALOG, PaidPlanId } from "./appConfig";
import { createAdminSupabaseClient } from "./supabase/admin";

export function getRazorpayConfig() {
  const keyId =
    process.env.RAZORPAY_KEY_ID?.trim() ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "";
  return { keyId, keySecret, webhookSecret };
}

export function isRazorpayConfigured(): boolean {
  const { keyId, keySecret } = getRazorpayConfig();
  return keyId.length > 0 && keySecret.length > 0;
}

export async function createRazorpayOrder(params: {
  planId: PaidPlanId;
  userId: string;
}) {
  const { keyId, keySecret } = getRazorpayConfig();
  if (!keyId || !keySecret) {
    throw new Error("Razorpay keys are not configured.");
  }

  const plan = PAID_PLAN_CATALOG[params.planId];
  const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const receipt = `ll_${params.planId}_${Date.now()}`.slice(0, 40);

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: plan.amountPaise,
      currency: "INR",
      receipt,
      notes: {
        user_id: params.userId,
        plan_tier: params.planId,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Razorpay order failed (${res.status}): ${errText}`);
  }

  return (await res.json()) as {
    id: string;
    amount: number;
    currency: string;
  };
}

function timingSafeHexEqual(expectedHex: string, actualHex: string): boolean {
  const a = Buffer.from(expectedHex, "utf8");
  const b = Buffer.from(actualHex, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyRazorpayPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const { keySecret } = getRazorpayConfig();
  if (!keySecret) return false;

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  return timingSafeHexEqual(expected, params.signature);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  headerSignature: string
): boolean {
  const { webhookSecret } = getRazorpayConfig();
  if (!webhookSecret || !headerSignature) return false;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  return timingSafeHexEqual(expected, headerSignature);
}

/**
 * Idempotently marks a Razorpay order as paid and upgrades the user's profile plan.
 */
export async function fulfillPaidOrder(params: {
  orderId: string;
  paymentId: string;
  expectedUserId?: string;
}) {
  const admin = createAdminSupabaseClient();
  if (!admin) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is missing. Add it in .env.local to activate paid plans."
    );
  }

  const { data: orderRow, error: orderErr } = await admin
    .from("payment_orders")
    .select("*")
    .eq("razorpay_order_id", params.orderId)
    .maybeSingle();

  if (orderErr || !orderRow) {
    throw new Error("Payment order not found.");
  }

  if (params.expectedUserId && orderRow.user_id !== params.expectedUserId) {
    throw new Error("Order does not belong to the signed-in user.");
  }

  if (orderRow.status === "paid") {
    return { alreadyFulfilled: true, planTier: orderRow.plan_tier as PaidPlanId };
  }

  const planTier = orderRow.plan_tier as PaidPlanId;
  const plan = PAID_PLAN_CATALOG[planTier];
  const expiresAt = new Date(
    Date.now() + plan.durationDays * 24 * 60 * 60 * 1000
  ).toISOString();

  await admin
    .from("payment_orders")
    .update({
      status: "paid",
      razorpay_payment_id: params.paymentId,
      paid_at: new Date().toISOString(),
    })
    .eq("razorpay_order_id", params.orderId);

  const { error: profileErr } = await admin.from("profiles").upsert(
    {
      id: orderRow.user_id,
      plan_tier: planTier,
      plan_expires_at: expiresAt,
    },
    { onConflict: "id" }
  );

  if (profileErr) {
    throw new Error(profileErr.message);
  }

  return {
    alreadyFulfilled: false,
    planTier,
    planExpiresAt: expiresAt,
  };
}
