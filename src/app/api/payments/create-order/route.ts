import { NextRequest, NextResponse } from "next/server";
import { PAID_PLAN_CATALOG, PaidPlanId } from "@/lib/appConfig";
import {
  createRazorpayOrder,
  getRazorpayConfig,
  isRazorpayConfigured,
} from "@/lib/razorpay";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase Auth must be connected before accepting payments." },
        { status: 400 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Razorpay keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.",
          missingRazorpay: true,
        },
        { status: 503 }
      );
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        {
          error:
            "SUPABASE_SERVICE_ROLE_KEY is missing in .env.local (needed to record verified orders).",
        },
        { status: 503 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Auth service unavailable." },
        { status: 500 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in first to purchase an Exam Pass." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { planId?: string };
    if (body.planId !== "term_pass" && body.planId !== "annual_pass") {
      return NextResponse.json(
        { error: "Invalid exam pass selected." },
        { status: 400 }
      );
    }

    const planId: PaidPlanId = body.planId;
    const plan = PAID_PLAN_CATALOG[planId];
    const order = await createRazorpayOrder({ planId, userId: user.id });

    const { error: insertErr } = await admin.from("payment_orders").insert({
      user_id: user.id,
      razorpay_order_id: order.id,
      plan_tier: planId,
      amount_paise: plan.amountPaise,
      status: "pending",
    });

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    const { keyId } = getRazorpayConfig();
    return NextResponse.json({
      orderId: order.id,
      amountPaise: order.amount,
      currency: order.currency,
      keyId,
      planName: plan.name,
      userEmail: user.email ?? "",
    });
  } catch (error) {
    console.error("create-order error:", error);
    const message =
      error instanceof Error ? error.message : "Could not create order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
