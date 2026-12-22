export const APP_CONFIG = {
  name: "LessonLens",
  badge: "CBSE 6–8",
  tagline:
    "Snap any private French or German textbook chapter → Line-by-line + Audio + Section A–D Exam Prep",
  supportEmail: "support@lessonlens.in",
  paymentsEnabled: false,
  freeLimits: {
    chapterScans: 15,
    notebookChecks: 40,
  },
} as const;

export type PaidPlanId = "term_pass" | "annual_pass";

export interface PricingPlan {
  id: "free" | PaidPlanId;
  name: string;
  priceInr: string;
  billingNote: string;
  badge?: string;
  features: string[];
  ctaLabel: string;
}

export const PAID_PLAN_CATALOG: Record<
  PaidPlanId,
  { name: string; amountPaise: number; durationDays: number }
> = {
  term_pass: {
    name: "Exam Term Pass (6 Months)",
    amountPaise: 34900,
    durationDays: 180,
  },
  annual_pass: {
    name: "Annual All-Year Pass (12 Months)",
    amountPaise: 69900,
    durationDays: 365,
  },
};

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free Starter",
    priceInr: "₹0",
    billingNote: "Try before exams",
    features: [
      "Sample Class 7 French & German chapters",
      "2 own-textbook chapter scans",
      "5 AI answer / notebook photo checks",
      "English & Hinglish line-by-line explanations",
    ],
    ctaLabel: "Start Free Now",
  },
  {
    id: "term_pass",
    name: "Exam Term Pass",
    priceInr: "₹349",
    billingNote: "One-time UPI • Valid 6 months",
    badge: "Most Popular for Half-Yearly / Finals",
    features: [
      "Up to 25 chapter scans per month (French or German)",
      "Unlimited revision of saved chapters",
      "Unlimited Section A–D practice & notebook photo grading",
      "Strict CBSE accent, umlaut & case checking",
    ],
    ctaLabel: "Get Term Pass (₹349)",
  },
  {
    id: "annual_pass",
    name: "Annual All-Year Pass",
    priceInr: "₹699",
    billingNote: "One-time UPI • Valid 12 months",
    features: [
      "Full academic year (Unit Tests + Half-Yearly + Annual)",
      "Both French & German included",
      "Up to 40 chapter scans per month",
      "Parent exam-readiness progress summary",
    ],
    ctaLabel: "Get Annual Pass (₹699)",
  },
];
