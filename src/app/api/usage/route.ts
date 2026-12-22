import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getUserQuotaStatus } from "@/lib/usageLimits";

export async function GET() {
  // Touch request cookies so Next.js never prerenders user session state statically
  await cookies();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      cloudEnabled: false,
      authenticated: false,
      quota: null,
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      cloudEnabled: false,
      authenticated: false,
      quota: null,
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({
      cloudEnabled: true,
      authenticated: false,
      quota: null,
    });
  }

  const quota = await getUserQuotaStatus(supabase, user.id);
  return NextResponse.json({
    cloudEnabled: true,
    authenticated: true,
    user: {
      id: user.id,
      email: user.email ?? null,
    },
    quota,
  });
}
