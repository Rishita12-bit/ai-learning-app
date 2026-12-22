import { NextRequest, NextResponse } from "next/server";
import {
  fulfillPaidOrder,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
  };
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const event = JSON.parse(rawBody) as RazorpayWebhookPayload;
    if (
      event.event === "payment.captured" ||
      event.event === "order.paid"
    ) {
      const paymentEntity = event.payload?.payment?.entity;
      if (paymentEntity?.order_id && paymentEntity?.id) {
        await fulfillPaidOrder({
          orderId: paymentEntity.order_id,
          paymentId: paymentEntity.id,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
