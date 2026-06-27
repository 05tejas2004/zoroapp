# 🔒 Zoro NutriDiet — Strategy LOCKED

**Date**: 2026-05-21
**Founder**: Dr. Srinivas Patel Punyala
**Status**: Permanent reference — do not modify without explicit founder approval

---

## Vision

> **"मूल को ठीक करो / Heal at the root."**

Make root-cause chronic disease healing accessible to every Indian, in their own language, at the lowest possible cost — through a **free Light v1 app** that mass-adopts, then a **Pro v2 paid tier** that monetizes once habit is established.

---

## 🎯 The Two-Product Strategy

### 🟢 Light v1 (NOW)
- **100% free** for all users
- **ZERO API integrations** — no Gemini, no OpenAI, no third-party AI
- **ZERO backend cost** — pure static React PWA on Vercel/Cloudflare free tier
- **Mass-adoption play** — viral via word-of-mouth, doctor's clinic, book readers
- **Languages**: English / Hindi / Kannada / Telugu (4 monolingual modes)
- **Target audience**: Chronic disease patients (40+, T2D/PCOS/Fatty Liver/BP/menopause)

### 🔵 Pro v2 (LATER — trigger-based)
- **Paid subscription**: ₹499 / ₹999 / ₹2,499 tiers
- **AI integrations**: Gemini Vision (photo meals) + Live (voice chat) + Text (insights)
- **Backend**: Node + PostgreSQL + Razorpay
- **Trigger threshold**: **50,000 weekly active users** (NOT 10 lakh installs)
- **Parallel development**: Begin when Light v1 stabilizes in market
- **Doctor Admin Panel**: Separate Pro product for Dr. Punyala's practice (multi-patient/notes/prescription)

---

## 🚫 Permanent Deletion Rules (Category A)

**These features CANNOT work without API → permanently delete from Light v1 codebase**:

1. AI Health Coach real-time chat (Gemini Live API)
2. Live voice coaching (Gemini Live API)
3. Photo meal AI analysis (Gemini Vision)
4. Lab report OCR + interpretation (Gemini Vision)
5. AI workout generation (Gemini text)
6. AI personalised daily insights (Gemini text)
7. AI symptom advisor (Gemini text reasoning)
8. AI recipe generation + image (Gemini + Imagen)
9. Fridge photo → recipes (Gemini Vision)
10. AI wellness report synthesis (Gemini text)
11. Health topic dialogues (Gemini text)
12. AI Assistant Voice picker (Gemini TTS)

**Components to delete from Light v1**:
- `components/AIHealthCoach.tsx`
- `components/Chatbot.tsx`
- `components/Advisor.tsx`
- `components/AIWorkoutSuggester.tsx`
- `components/PhotoMealLogger.tsx`
- Imports/calls in `services/geminiService.ts` (most exports)

These components **may live in a parallel `pro-v2` git branch** for future reuse. NOT in Light v1's main branch.

---

## 🔧 Rebuild Without API Rules (Category B)

**These features CAN work without API → rebuild as local equivalents**:

| AI-Dependent Feature | Local Equivalent |
|---|---|
| AI Coach (chat) | **Local FAQ Search**: User types question → JS searches across 50 lessons + 65 recipes + supplement DB → returns top matches with citations |
| AI Diet Plan | **Rule-based generator** in `localDietService.ts` (already exists — expand to cover all conditions) |
| AI Workout Suggester | **Static Workout Library** (already exists with 10+ templates — polish UX) |
| AI Recipe Generation | **Static recipe database** (`recipeLibrary.ts` — 65 recipes already exist) |
| AI Insight | **Lesson Rotation**: Show rotating tip from today's lesson + rule-based personalization |
| Lab Report OCR | **Tesseract.js client-side OCR** (already in deps) → basic value extraction |
| Wellness Report | **jsPDF static synthesis** from local data (no Gemini synthesis) |

**Rebuild path**: Keep the UI shells, replace AI calls with deterministic local logic.

---

## 💰 Cost Economics (Locked)

### Light v1 Monthly Costs
| Item | Cost |
|---|---|
| Vercel/Cloudflare Pages hosting | **₹0** (free tier) |
| Domain (annual / 12) | ~₹100 |
| Bandwidth (≤100GB) | **₹0** |
| Sentry error monitoring (free tier) | **₹0** |
| PostHog analytics (free tier, 1M events) | **₹0** |
| Email (Resend / AWS SES free tier) | **₹0** |
| **TOTAL** | **~₹100-2K/month** |

### At 10 lakh free users
| Item | Cost |
|---|---|
| Bandwidth (exceeds free tier) | ~₹5-10K |
| Sentry paid tier | ~₹2K |
| PostHog paid tier | ~₹3K |
| **TOTAL** | **~₹10-15K/month max** |

### Pro v2 at 1000 paying users
| Item | Cost |
|---|---|
| AWS ECS + RDS + Redis | ~₹6-10K |
| Gemini API (avg 30 req/user/day) | ~₹15-30K |
| Razorpay fees (2-3%) | ~₹2K |
| Backend hosting | ~₹3K |
| **TOTAL** | **~₹26-45K/month** |

**Pro v2 revenue at 1000 paying users**: ₹4.99 lakh – ₹24.9 lakh/month (depending on tier mix) — easily covers costs.

---

## 📊 Pro v2 Trigger — Exactly Defined

### Trigger Conditions (ALL must be true)
1. ✅ **50,000 weekly active users** (WAU) on Light v1
2. ✅ Sustained for at least 4 consecutive weeks
3. ✅ Avg session duration > 3 minutes (engagement signal)
4. ✅ Lesson read-through rate > 25% (content stickiness)
5. ✅ At least 10% of users on Day 14+ of protocol (retention signal)

### NOT Trigger Conditions
- ❌ "1 lakh app installs" alone (installs without engagement are noise)
- ❌ "20 lakh users globally" (target is engagement, not raw count)
- ❌ Time-based ("launch Pro v2 in 6 months") — only metrics matter

### When Triggered
1. Switch `AI_FEATURES_ENABLED = true` in `services/aiAvailable.ts`
2. Add Settings → "Add Gemini API Key" page (user brings own key initially)
3. Launch Razorpay subscription (₹499/999/2,499 tiers)
4. Pro v2 features unlock: AI Coach, Photo Meal, Voice Coach, AI Diet, etc.
5. Doctor Admin Panel released as separate product

---

## 🌳 Git Branching Strategy

```
main                  ← Light v1 PRODUCTION (free public app)
  ↑ stable, always deployable

pro-v2                ← Pro v2 development (parallel)
  ↑ AI integrations, backend, payments
  ↑ branched off when Light v1 stabilizes

doctor-panel          ← Doctor Admin Panel (separate product)
  ↑ Multi-patient + notes + prescription + appointments
  ↑ Branched off when Sir ready to commercialize practice
```

**Rule**: Light v1 is sacrosanct. Pro v2 + Doctor Panel are layers ON TOP — never modify Light v1 to satisfy Pro v2 needs.

---

## 🛠️ What Light v1 Includes (No-API Functional Features)

### 100% Working Without API
- ✅ 50 daily research lessons (HTML + Neerja MP3s pre-recorded)
- ✅ 4-language UI (English/Hindi/Kannada/Telugu monolingual)
- ✅ Rule-based diet plan generator (`localDietService.ts`)
- ✅ Manual meal logging (text entry)
- ✅ Photo logging (basic — camera + manual description)
- ✅ Workout Library (10+ static templates)
- ✅ Health Monitor (weight/BP/BG/sleep/steps charts)
- ✅ Symptom Tracker (form-based daily check-in)
- ✅ Mood + Cravings Calendar (local)
- ✅ Fasting Tracker (16:8 / 14:10 / Custom)
- ✅ Water Tracker (local)
- ✅ Sleep Tracker (local)
- ✅ 90-Day Reversal Protocol calendar
- ✅ Body Measurements (waist/hip/neck/arms)
- ✅ Step Habit Tracker
- ✅ Plate Builder (manual macro estimation)
- ✅ Recipe Browser (65 recipes static)
- ✅ Doctor PDF Report (jsPDF, no AI)
- ✅ Reminders (browser Notification API)
- ✅ Streaks + Achievements (local logic)
- ✅ Supplement Advisor (rule-based)
- ✅ Citation Library (50 PubMed citations static)
- ✅ Cleanse Education
- ✅ Family Mode (cook for non-patient family)
- ✅ Mood Calendar
- ✅ Journal entries (local)
- ✅ Saved Plans library
- ✅ Progress Photos (camera, no AI)
- ✅ Export/Backup (CSV download)
- ✅ Local PIN lock (Web Crypto API)
- ✅ Social Share buttons (intent URLs)
- ✅ Online Shopping List (curated supplement links)

### Removed in Light v1 (Category A delete)
- ❌ AI Health Coach
- ❌ AI Chatbot
- ❌ AI Symptom Advisor
- ❌ AI Workout Suggester
- ❌ AI Photo Meal Analysis
- ❌ AI Lab Report Analyzer
- ❌ AI Voice (TTS picker)
- ❌ AI Daily Insights
- ❌ AI Wellness Report

### Hidden in Light v1 (will activate in Pro v2)
- 🔒 Doctor Admin Panel features (Multi-Patient, Notes, Appointments, Prescription, Coach Dashboard) — components in codebase, hidden from FeaturesHub

---

## 🚀 Launch Plan

### Phase 1 (Now → 2 weeks)
1. Execute Category A permanent deletes
2. Polish Category B local equivalents
3. Final QA pass on 4-language flows
4. Set up PostHog analytics (no PII)
5. Deploy to Vercel with custom domain

### Phase 2 (Week 3-4)
1. Soft launch to Dr. Punyala's existing patients (~50)
2. Collect feedback, iterate
3. Add to clinic onboarding (every new patient gets app link)
4. Promote on book reader channels

### Phase 3 (Month 2-3)
1. Public launch via PR + book community
2. Word-of-mouth amplification
3. Track 50K WAU trigger
4. Begin Pro v2 parallel dev

### Phase 4 (When trigger hits)
1. Pro v2 launch + Razorpay
2. Doctor Admin Panel commercial release
3. Optional: India regional language expansion (Tamil/Marathi/Bengali/Gujarati)

---

## 📋 Open Questions for Founder

1. ☐ Custom domain name? (zoro-nutridiet.app / healfromtheroot.in / other?)
2. ☐ Privacy policy + Terms drafted for free launch?
3. ☐ Soft-launch patient list (50 from clinic) ready?
4. ☐ DPDPA Act 2023 minimum compliance (no PII = mostly compliant)?
5. ☐ Cyber liability insurance need?
6. ☐ Brand assets — final logo / app icon for store submissions?

---

## 🔁 Strategy Review Schedule

- **Monthly**: Review WAU + engagement metrics vs Pro v2 trigger thresholds
- **Quarterly**: Strategy audit — any directional change?
- **Annual**: Full strategy refresh

**Strategy is LOCKED until trigger conditions met. No mid-flight changes without founder approval.**

---

*From Dr. Srinivas Patel Punyala's clinical practice → Zoro NutriDiet · Heal From The Root*
*Strategy authored 2026-05-21 · Founder + Claude Code collaboration*
