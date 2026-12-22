# Publishing LessonLens Publicly (Launch Checklist)

Follow these 4 steps to take **LessonLens** live for everyone on your own public URL.

---

## 1. Run the Final SQL Schema in Supabase
1. Open your Supabase **SQL Editor**: `https://supabase.com/dashboard/project/<your-project-id>/sql/new`
2. Paste the full contents of `supabase/schema.sql` and click **Run**.
   - Creates `profiles`, `chapters`, `practice_attempts`, `usage_logs`, `payment_orders`, and `tts_cache`.
   - Protects `plan_tier` and `plan_expires_at` with a trigger so users cannot upgrade themselves from the browser.

---

## 2. Push Code Safely to GitHub
Make sure `.env.local` is **never** committed (`.gitignore` already ignores `.env*` by default):

```bash
git init
git add .
git status   # Verify .env.local is NOT listed!
git commit -m "Initial public launch build of LessonLens"
git branch -M main
git remote add origin https://github.com/<your-username>/lessonlens.git
git push -u origin main
```

---

## 3. Deploy to Vercel
1. Go to https://vercel.com → **Add New Project** → Import your GitHub repository.
2. Add these **Environment Variables** in Vercel Project Settings:
   - `GEMINI_API_KEY` (consider rotating a fresh production key in Google AI Studio)
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (from Supabase **Settings → API Keys** — keep secret!)
   - *(When Razorpay is ready)* `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
3. Click **Deploy**. You will get a live HTTPS URL like `https://lessonlens.vercel.app`.
4. **Update Supabase Redirect URLs:**
   - Go to Supabase **Authentication → URL Configuration**
   - Set **Site URL** to `https://lessonlens.vercel.app`
   - Add `https://lessonlens.vercel.app/auth/callback` under **Redirect URLs**

---

## 4. Enable Razorpay UPI Payments
1. Sign up at https://razorpay.com and start in **Test Mode** first.
2. Copy **Key ID** and **Key Secret** (`Settings → API Keys`) into `.env.local` / Vercel.
3. Optional webhook (recommended for UPI): In Razorpay **Settings → Webhooks**, point to:
   `https://lessonlens.vercel.app/api/payments/webhook`
   with events `payment.captured` and `order.paid`, and save the Webhook Secret in `RAZORPAY_WEBHOOK_SECRET`.
4. Complete Razorpay KYC to switch from **Test Mode** to **Live Mode**.
