import type { SupabaseClient } from "@supabase/supabase-js";
import { APP_CONFIG } from "./appConfig";

export type PlanTier = "free" | "term_pass" | "annual_pass";
export type UsageActionType = "chapter_scan" | "notebook_grade";

export interface QuotaStatus {
  planTier: PlanTier;
  planExpiresAt: string | null;
  scansUsed: number;
  scansLimit: number;
  checksUsed: number;
  checksLimit: number;
  canScan: boolean;
  canGrade: boolean;
}

const PLAN_LIMITS: Record<
  PlanTier,
  { scansLimit: number; checksLimit: number }
> = {
  free: {
    scansLimit: APP_CONFIG.freeLimits.chapterScans,
    checksLimit: APP_CONFIG.freeLimits.notebookChecks,
  },
  term_pass: {
    scansLimit: 25,
    checksLimit: 100,
  },
  annual_pass: {
    scansLimit: 40,
    checksLimit: 200,
  },
};

/**
 * Computes 30-day rolling usage and active plan tier from Supabase.
 */
export async function getUserQuotaStatus(
  supabase: SupabaseClient,
  userId: string
): Promise<QuotaStatus> {
  // Ensure profile exists (helpful if user signed up before trigger ran)
  await supabase
    .from("profiles")
    .upsert({ id: userId }, { onConflict: "id", ignoreDuplicates: true });

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan_tier, plan_expires_at")
    .eq("id", userId)
    .maybeSingle();

  let effectiveTier: PlanTier = "free";
  const expiresAt = profile?.plan_expires_at ?? null;

  if (
    profile?.plan_tier === "term_pass" ||
    profile?.plan_tier === "annual_pass"
  ) {
    if (!expiresAt || new Date(expiresAt).getTime() > Date.now()) {
      effectiveTier = profile.plan_tier;
    }
  }

  const thirtyDaysAgoIso = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  const [scanCountRes, gradeCountRes] = await Promise.all([
    supabase
      .from("usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("action_type", "chapter_scan")
      .gte("created_at", thirtyDaysAgoIso),
    supabase
      .from("usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("action_type", "notebook_grade")
      .gte("created_at", thirtyDaysAgoIso),
  ]);

  const scansUsed = scanCountRes.count ?? 0;
  const checksUsed = gradeCountRes.count ?? 0;
  const { scansLimit, checksLimit } = PLAN_LIMITS[effectiveTier];

  return {
    planTier: effectiveTier,
    planExpiresAt: expiresAt,
    scansUsed,
    scansLimit,
    checksUsed,
    checksLimit,
    canScan: scansUsed < scansLimit,
    canGrade: checksUsed < checksLimit,
  };
}

export async function recordUsageEvent(
  supabase: SupabaseClient,
  userId: string,
  actionType: UsageActionType
) {
  await supabase.from("usage_logs").insert({
    user_id: userId,
    action_type: actionType,
  });
}
