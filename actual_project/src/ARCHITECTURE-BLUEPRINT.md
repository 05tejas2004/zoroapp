# Zoro NutriDiet — Architecture Blueprint v1.0

**Project:** Zoro NutriDiet (tagline: *Heal From The Root*)
**Founder:** Dr. Srinivas Patel Punyala
**Document type:** Master architecture & roadmap document — **FUTURE Pro v2 vision**
**Audience:** Development team, designers, business stakeholders
**Status:** **Pro v2 BLUEPRINT — NOT current implementation.** See disclaimer below.
**Date:** May 2026
**Version:** 1.0

---

## ⚠️ DISCLAIMER — 2026-06-02 STATUS

**This document describes a FUTURE Pro v2 architecture with cloud + Gemini AI + payment integration. It is NOT the current state.**

**Current state (Light v1, locked in 2026-05-23, hardened 2026-06-02):**
- ✅ ZERO cloud, ZERO backend, ZERO Gemini AI, ZERO payment
- ✅ Pure local React PWA, all 44 features work 100% offline
- ✅ All Gemini references below are PRO V2 ROADMAP, not active code
- ✅ `geminiService.ts` physically moved to `.deleted_R102_audit/` folder (no longer in active codebase)
- ✅ `vite.config.ts` hardened — no API keys injected into bundle
- ✅ `useConsents.ts` `ai_analysis` consent removed (was misleading patients)

**Do NOT read this document as current architecture.** For current state, see App.tsx + vite.config.ts + MEMORY.md Rule 4.

---

## 📋 How to Read This Document

| Section | Audience |
|---|---|
| 1. Executive Summary | Founder + business stakeholders |
| 2-4. Vision, current state, target | All team |
| 5-10. Tech architecture | Developers + tech leads |
| 11. Compliance | Legal + founder + DPO |
| 12-15. Business | Founder + business team |
| 16-18. Operations | Project manager + founder |
| 19-21. Reference | All team |

**Founder note (Hindi/Hinglish):** Sir, har section ke shuru mein **plain Hindi summary** hai — usse aap pura context samjh sakte ho bina technical jargon ke. Detail wala part developer team ke liye hai.

---

## 1. Executive Summary

### 1.1 Plain Hindi Summary (founder ke liye)

Zoro NutriDiet ek **AI-powered chronic disease coaching app** hai jo Dr. Srinivas Patel Punyala ke "Heal From The Root" approach pe based hai. Yeh app diabetes, fatty liver, PCOS, BP jaise chronic problems ko **root cause se theek karne** ke liye personalized guidance deta hai — Hindi, Telugu, Kannada, Tamil, English mein.

**Strategic decision:** Hum HealthifyMe (₹208/mo) jaisa generic AI nutrition app NAHI banayenge. Hum **Twin Health/Sugar.fit/Fitterfly category** mein khelenge — but unse 5-10 guna sasta, AI-first, multi-language with founder's clinical credibility.

**Pricing:** Standard ₹499/mo, Premium ₹999/mo, **Pro ₹2,499/mo** (with monthly doctor teleconsult). Annual plans 33% off.

**Phase 1 launch goal:** 8-10 weeks development, Beta with 50 existing patients, Public launch in Telugu market first (riding book momentum).

**Total Phase 1 scope cut by ~40%:** Hum currently overbuilt hain (47 components). 12 features ko Phase 2/3 mein push karenge taaki MVP fast aur cheap ship ho.

### 1.2 Strategic shifts from current state

| What | Current state | Target state |
|---|---|---|
| **Brand** | "Gemini Longevity Health Hub" (generic) | **"Zoro NutriDiet — Heal From The Root"** |
| **Category** | AI nutrition app (commodity) | **Root-cause chronic disease coach** |
| **Target user** | General health seekers | **Chronic disease patients (40+, T2D/PCOS/fatty liver/BP)** |
| **Pricing** | Undefined | **3-tier: ₹499 / ₹999 / ₹2,499** |
| **Languages** | 15 listed, partial impl | **4 fully supported: EN/HI/TE/KN** |
| **Components** | 47 (over-scoped) | **~30 (focused MVP)** |
| **Compliance** | None | **DPDPA 2023 + DPDP Rules 2025 ready** |

---

## 2. Vision & Positioning

### 2.1 Vision Statement

> *To make root-cause chronic disease healing accessible to every Indian, in their own language, at the price of a doctor's visit per month.*

### 2.2 Positioning

**Tagline:** "मूल को ठीक करो / Heal at the root."

**Category we own:** AI Root Cause Health Coach

**Why this is defensible:**
- HealthifyMe doesn't have founder credibility (book + clinic)
- Twin Health/Sugar.fit are 5-10x more expensive
- No competitor has native multi-language Indian language experience
- Book IP gives us daily content moat that competitors can't replicate

### 2.3 What we are NOT

- ❌ A calorie counter (MyFitnessPal/HealthifyMe own that)
- ❌ A weight loss app (Noom owns behavior change)
- ❌ A fitness/workout app (Cult.fit owns fitness)
- ❌ A general wellness app (too broad)

### 2.4 Brand voice

| Attribute | Description |
|---|---|
| Tone | Warm, doctor-like, evidence-based |
| Voice | "I understand. Here's why this is happening, and what we'll do." |
| Avoid | Hype, "miracle cure," gimmicky AI terminology |
| Inspiration | A trusted family doctor + a knowledgeable nutritionist |

---

## 3. Current State Analysis

### 3.1 Codebase Snapshot

Located at: `C:/Users/Drsri/Desktop/zoro-app/`

**Stats:**
- React 19 + TypeScript 5.8 + Vite 6
- ~40 components in `components/` folder
- 2 services (`geminiService.ts`, `healthService.ts`)
- Single mockData file for community
- Tailwind CSS (CDN-loaded, not in dependencies)
- Google Gemini AI SDK (`@google/genai`)
- Local browser storage (no backend yet)

### 3.2 What Exists (14 tabs)

| Tab | Component | Status | Phase 1 plan |
|---|---|---|---|
| Home | `Dashboard.tsx` | ✅ Working | Keep, redesign |
| Planner | `UserInputForm.tsx` + `DietPlanDisplay.tsx` | ✅ Working | Keep, polish |
| Reports | `MedicalReceipts.tsx` + `ReportAnalyzer.tsx` | ✅ Working | Keep |
| Monitor | `HealthMonitor.tsx` | ✅ Working | Keep, expand |
| Saved Plans | `SavedPlans.tsx` | ✅ Working | Move to sub-menu |
| Reminders | `Reminders.tsx` | ✅ Working | Keep, add push notif |
| Logger | `FoodLogger.tsx` | 🟡 Text only | Add photo logging |
| Exercise | `ExerciseLogger.tsx` + `AIWorkoutSuggester.tsx` | ✅ Working | Keep |
| AI Coach | `AIHealthCoach.tsx` + `Chatbot.tsx` | ✅ Working | Replace Live API → text + browser TTS |
| Journal | `Journal.tsx` | ✅ Working | Move to sub-menu |
| Recipes | `Recipes.tsx` | 🟡 AI-only | Add curated DB |
| Challenges | `Challenges.tsx` | ✅ Working | Add streaks |
| Community | `Community.tsx` + many | ❌ Overbuilt | **Defer to Phase 2** |
| Subscription | `Subscription.tsx` | 🟡 UI only | Add Razorpay |

### 3.3 Components to Defer/Remove (Phase 1)

```
components/
  Community.tsx          ← DEFER (Phase 2)
  CommunityProfile.tsx   ← DEFER
  CommentsModal.tsx      ← DEFER
  CreateShort.tsx        ← REMOVE
  ShortVideoPlayer.tsx   ← REMOVE
  Flashboard.tsx         ← REMOVE
  Assistant.tsx          ← REMOVE (empty stub)
  FitnessVideos.tsx      ← REMOVE (empty stub)
  Insights.tsx           ← REMOVE (empty stub)
  VoiceSetupModal.tsx    ← REMOVE (use browser TTS picker)
```

### 3.4 Components to Add (Phase 1)

```
components/
  PhotoMealLogger.tsx       ← NEW (Gemini Vision)
  BarcodeScanner.tsx        ← NEW (OpenFoodFacts)
  HealthConnectSync.tsx     ← NEW
  StreakCard.tsx            ← NEW (gamification)
  DailyLessonCard.tsx       ← NEW (book content)
  WaterTracker.tsx          ← NEW
  SleepTracker.tsx          ← NEW
  DPDPAConsent.tsx          ← NEW (legal)
  DataExportPortal.tsx      ← NEW (legal)
  AccountDeletionFlow.tsx   ← NEW (legal)
  RazorpayCheckout.tsx      ← NEW (payment)
  ProgressPhotos.tsx        ← NEW
  WeeklyReport.tsx          ← NEW (auto-generated)
```

---

## 4. Target Architecture (High Level)

### 4.1 System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      MOBILE WEB APP (PWA)                        │
│              React 19 + TypeScript + Tailwind + Vite             │
│   ┌────────────────────────────────────────────────────────┐    │
│   │  UI Layer:  14 → 9 main tabs, sub-menus for rest       │    │
│   │  State:     React Context (AppContext.tsx)             │    │
│   │  Routing:   Hash-based, simple                         │    │
│   └────────────────────────────────────────────────────────┘    │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTPS
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND API (Node + Express)                  │
│              India region (Mumbai/Hyderabad AWS)                 │
│   ┌────────────────┐  ┌──────────────┐  ┌─────────────────┐    │
│   │  Auth (JWT)    │  │  User CRUD   │  │  Diet plan API  │    │
│   │  Subscription  │  │  Logs        │  │  Photo analysis │    │
│   │  DPDPA portal  │  │  Reminders   │  │  Reports        │    │
│   └────────────────┘  └──────────────┘  └─────────────────┘    │
└──────┬───────────────────────┬──────────────────┬──────────────┘
       │                       │                  │
       ↓                       ↓                  ↓
┌─────────────┐         ┌─────────────┐    ┌─────────────────┐
│ PostgreSQL  │         │  Gemini API │    │  Razorpay       │
│ (user data, │         │  (AI calls) │    │  (payments)     │
│  logs, etc) │         │             │    │                 │
└─────────────┘         └─────────────┘    └─────────────────┘

External integrations:
  ↓ Health Connect (Android) / HealthKit (iOS)
  ↓ OpenFoodFacts (barcode DB)
  ↓ FCM/APNS (push notifications)
  ↓ Sentry (errors), PostHog (analytics)
```

### 4.2 Architecture principles

1. **Mobile-first** — 90%+ users on phones
2. **PWA, then native** — Phase 1 PWA, Phase 3 native iOS/Android
3. **API-first backend** — UI is one consumer; future: native apps + clinic dashboard
4. **AI as augmentation, not replacement** — Always include "consult doctor" disclaimer
5. **Cache aggressively** — Reduce Gemini API costs (most queries are repeated)
6. **Fail gracefully** — Offline mode for logging, sync when online
7. **Progressive disclosure** — Don't overwhelm new users with 14 tabs

---

## 5. Technical Stack (Detailed)

### 5.1 Frontend

| Layer | Choice | Reason |
|---|---|---|
| Framework | React 19 | Already in codebase, mature ecosystem |
| Language | TypeScript 5.8 | Type safety = fewer bugs |
| Build tool | Vite 6 | Fast HMR, small bundle |
| Styling | Tailwind CSS 3.4 | Already in use; install properly (not CDN) |
| State | React Context + useReducer | Already implemented; sufficient for Phase 1 |
| Routing | wouter or react-router-dom | Lightweight |
| Forms | react-hook-form + zod | Validation at boundary |
| HTTP | fetch + tanstack-query | Caching for free |
| PWA | vite-plugin-pwa | Offline support |
| i18n | react-i18next | 4 languages out of the box |
| Icons | lucide-react | Consistent, free |
| Charts | recharts | Used in Monitor; keep |

### 5.2 Backend (NEW for Phase 1)

| Layer | Choice | Reason |
|---|---|---|
| Runtime | Node.js 22 LTS | Same language as frontend |
| Framework | Express 5 or Fastify | Battle-tested |
| Language | TypeScript | Type sharing with frontend |
| ORM | Prisma | Best DX with PostgreSQL |
| Database | PostgreSQL 16 (AWS RDS Mumbai) | Mature, JSON support |
| Cache | Redis (ElastiCache Mumbai) | Diet plan caching |
| Queue | BullMQ (Redis) | Async tasks (email, reports) |
| File storage | AWS S3 (Mumbai) | Profile photos, lab reports |
| Auth | JWT + refresh tokens | Standard |
| Email | Resend or AWS SES | Transactional |
| SMS | MSG91 | India-first OTP |
| Push | FCM (Firebase) | Cross-platform |

### 5.3 AI / ML

| Service | Use case | Cost (estimated) |
|---|---|---|
| Gemini 1.5 Flash | Diet plan, food log parsing | ~₹15K/mo at 1K users |
| Gemini 1.5 Pro Vision | Photo meal logging, lab report analysis | ~₹15K/mo |
| Browser Web Speech API | TTS for voice coach (NO Live API) | Free |
| OpenFoodFacts API | Barcode → food data | Free |

**Total AI cost target:** ~₹30-35K/month at 1,000 paying users.

### 5.4 DevOps & Hosting

| Component | Choice | Cost |
|---|---|---|
| Frontend hosting | Vercel (Mumbai edge) or Cloudflare Pages | ~₹0-2K |
| Backend hosting | AWS ECS Fargate (Mumbai) | ~₹3-8K |
| Database | AWS RDS PostgreSQL t4g.small | ~₹2K |
| Cache | AWS ElastiCache Redis | ~₹800 |
| CDN | Cloudflare | Free tier |
| Domain | Namecheap or GoDaddy | ~₹1K/year |
| Monitoring | Sentry (errors) + PostHog (analytics) | ~₹2K |
| Backup | AWS S3 with lifecycle | ~₹500 |

### 5.5 Tooling

| Tool | Purpose |
|---|---|
| GitHub | Code hosting, PR reviews |
| GitHub Actions | CI/CD |
| Linear or Jira | Issue tracking |
| Figma | UI design |
| Postman / Hoppscotch | API testing |
| ESLint + Prettier | Code quality |
| Vitest | Unit tests |
| Playwright | E2E tests |

---

## 6. Data Model

### 6.1 Core entities (PostgreSQL)

```sql
-- Users
users (
  id UUID PK,
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  name TEXT,
  age INT,
  gender TEXT,
  weight_kg NUMERIC,
  height_cm NUMERIC,
  language ENUM('en','hi','te','kn'),
  unit_system ENUM('metric','imperial'),
  subscription_tier ENUM('free','standard','premium','pro'),
  subscription_expires_at TIMESTAMPTZ,
  dpdpa_consents JSONB, -- granular consent map
  created_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ -- soft delete for DPDPA 30-day window
)

-- Health profile
health_profiles (
  user_id UUID FK,
  conditions TEXT[], -- ['diabetes','pcos','fatty_liver']
  medications TEXT[],
  allergies TEXT[],
  diet_type TEXT,
  veg_mode TEXT,
  goals TEXT[],
  primary_nutrient TEXT,
  secondary_nutrients TEXT[],
  updated_at TIMESTAMPTZ
)

-- Diet plans
diet_plans (
  id UUID PK,
  user_id UUID FK,
  name TEXT,
  generated_at TIMESTAMPTZ,
  plan_data JSONB, -- 7-day plan structure
  is_saved BOOLEAN,
  parent_plan_id UUID -- for "regenerated" tracking
)

-- Meal logs
meal_logs (
  id UUID PK,
  user_id UUID FK,
  logged_at TIMESTAMPTZ,
  source ENUM('text','photo','barcode'),
  raw_input TEXT,
  photo_url TEXT,
  parsed_meal JSONB, -- macros, ingredients
  meal_type ENUM('breakfast','lunch','dinner','snack')
)

-- Exercise logs
exercise_logs (
  id UUID PK,
  user_id UUID FK,
  logged_at TIMESTAMPTZ,
  exercise_name TEXT,
  duration_min INT,
  calories_burned INT,
  source ENUM('manual','health_connect','ai_estimate')
)

-- Health metrics (BP, sugar, weight, etc.)
health_metrics (
  id UUID PK,
  user_id UUID FK,
  metric_type TEXT, -- 'blood_pressure','blood_sugar_fasting',etc.
  value JSONB, -- {systolic: 120, diastolic: 80} or {value: 95}
  measured_at TIMESTAMPTZ,
  source ENUM('manual','medical_report','wearable')
)

-- Lab reports
lab_reports (
  id UUID PK,
  user_id UUID FK,
  uploaded_at TIMESTAMPTZ,
  file_url TEXT, -- S3
  ai_analysis JSONB,
  extracted_metrics JSONB
)

-- Reminders
reminders (
  id UUID PK,
  user_id UUID FK,
  type ENUM('meal','medication','water','exercise','custom'),
  schedule_cron TEXT,
  message TEXT,
  is_active BOOLEAN
)

-- Streaks (NEW for Phase 1)
streaks (
  user_id UUID PK,
  current_streak INT,
  longest_streak INT,
  last_active_date DATE,
  streak_type ENUM('login','meal_log','exercise')
)

-- Achievements
achievements (
  id UUID PK,
  user_id UUID FK,
  achievement_id TEXT, -- 'log1','planner', etc.
  achieved_at TIMESTAMPTZ
)

-- Daily lessons (book content)
daily_lessons (
  id UUID PK,
  day_number INT, -- 1-365
  language TEXT,
  title TEXT,
  content_md TEXT,
  audio_url TEXT,
  source_chapter TEXT
)

-- User lesson progress
user_lessons (
  user_id UUID FK,
  lesson_id UUID FK,
  completed_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, lesson_id)
)

-- Subscriptions
subscriptions (
  id UUID PK,
  user_id UUID FK,
  tier TEXT,
  razorpay_subscription_id TEXT,
  razorpay_customer_id TEXT,
  status TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ
)

-- DPDPA audit log
dpdpa_events (
  id UUID PK,
  user_id UUID FK,
  event_type TEXT, -- 'consent_given','consent_revoked','data_exported','account_deleted'
  details JSONB,
  occurred_at TIMESTAMPTZ
)
```

### 6.2 Data flow patterns

**Diet plan generation:**
```
User → UI → Backend → Cache check → (miss) → Gemini → Save to DB → Cache → Return
```
**Cache key:** Hash of (user_id, profile_state, preferences) → 7-day TTL

**Photo meal log:**
```
Photo → Compress (client) → Upload to S3 → Backend → Gemini Vision → Parse macros → Save log → Update streak
```

**Lab report analysis:**
```
PDF/Image → Upload to S3 → Backend → Gemini Vision → Extract metrics → Confirm with user → Save to health_metrics + ai_analysis
```

---

## 7. AI Integration Strategy

### 7.1 Gemini API usage

| Use case | Model | Avg tokens/call | Frequency |
|---|---|---|---|
| Diet plan (7-day) | Gemini 1.5 Flash | ~8K out | 1/week/user |
| Food log (text) | Flash | ~500 out | 3-5/day/user |
| Food log (photo) | Pro Vision | ~1K out | 2-3/day/user |
| Exercise estimate | Flash | ~200 out | 1-2/day/user |
| Lab report analysis | Pro Vision | ~3K out | 1-2/month/user |
| AI Coach chat | Flash | ~500/turn | 5-10/week/user |
| Recipe generation | Flash | ~2K out | On demand |
| Content moderation | Flash | ~100 out | On every UGC submission |

### 7.2 Cost optimization tactics

1. **Cache diet plans** — same user + same profile = same plan for 7 days
2. **Use Flash, not Pro** — Pro only for vision tasks
3. **Batch operations** — log analysis at end of day, not per meal
4. **Cap Premium tier AI** — max 1 daily report, 10 chats/day
5. **Rate-limit free tier** — 3 plans/month, basic features only
6. **Prompt engineering** — short, structured prompts with JSON schema
7. **Embeddings cache** — for recipe similarity, use embedding store

### 7.3 Prompt strategy

**Single prompt template family (with placeholders):**

```typescript
// Diet plan prompt example
const DIET_PLAN_PROMPT = `
You are a clinical nutritionist trained in Dr. Srinivas Patel's "Heal From The Root" approach.
Generate a 7-day diet plan for this patient:

Profile:
- Age: {age}, Gender: {gender}
- Conditions: {conditions}
- Goals: {goals}
- Cuisine preference: {cuisine}
- Diet type: {dietType}
- Allergies: {allergies}

Constraints:
- Target calories: {targetCalories}
- Macros: {macros}
- Language for instructions: {language}

Philosophy alignment:
- Whole foods over processed
- Address root cause (insulin resistance, inflammation, gut health)
- Anti-inflammatory ingredients prioritized
- Realistic for Indian household cooking

Output JSON only, matching this schema: {schema}
`;
```

**Schema-first responses** — every Gemini call returns validated JSON, parsed with zod.

### 7.4 Safety & disclaimers

Every AI output must include:
- "This is educational information, not medical advice"
- "Consult your doctor before changing medications"
- "Individual results may vary"

**Banned phrases (pre-filter):**
- "cure", "reverse", "without medication", "miracle"
- Replace with: "support", "improve markers", "complement medical care"

---

## 8. Feature Roadmap

### 8.1 Phase 1 — MVP (Week 1-8)

**Goal:** Launchable product to 50 beta patients.

#### Phase 1A — Foundation (Week 1-2)

| Feature | Component | Effort (dev-days) |
|---|---|---|
| Rebrand to Zoro NutriDiet | All UI strings, package.json | 2 |
| Tailwind proper install (no CDN) | Build config | 1 |
| Backend skeleton (Auth, User CRUD) | New repo | 5 |
| PostgreSQL schema + migrations | Prisma | 3 |
| Email/phone OTP login | New | 3 |
| 4-language i18n setup | react-i18next + JSON files | 3 |

#### Phase 1B — Core features (Week 3-5)

| Feature | Component | Effort |
|---|---|---|
| Diet plan with caching | `UserInputForm` + `DietPlanDisplay` + cache | 4 |
| Food logger (text) | `FoodLogger` (existing, polish) | 2 |
| **Photo meal logging** | **`PhotoMealLogger` (NEW)** | 5 |
| **Barcode scanner** | **`BarcodeScanner` (NEW)** | 3 |
| Exercise logger | `ExerciseLogger` (existing) | 1 |
| Health metrics monitor | `HealthMonitor` (existing) | 2 |
| Medical report analyzer | `MedicalReceipts` (existing) | 2 |
| **Streaks system** | **`StreakCard` (NEW)** | 3 |
| **Daily lesson card** | **`DailyLessonCard` (NEW) + content seeding** | 5 |
| **Water + sleep tracker** | **NEW** | 2 |

#### Phase 1C — Compliance & monetization (Week 6-7)

| Feature | Component | Effort |
|---|---|---|
| **DPDPA consent flow** | `DPDPAConsent` (NEW) | 3 |
| **Data export portal** | `DataExportPortal` (NEW) | 3 |
| **Account deletion (30-day soft delete)** | `AccountDeletionFlow` (NEW) | 2 |
| Privacy policy in 4 languages | Static pages | 2 |
| Terms of service in 4 languages | Static pages | 2 |
| **Razorpay subscription** | `RazorpayCheckout` (NEW) | 5 |
| Free trial logic (7 days) | Backend + UI | 2 |
| **Push notifications setup** | FCM integration | 3 |
| Reminders → push notifications | Existing `Reminders` + new dispatcher | 2 |

#### Phase 1D — Polish & beta (Week 8)

| Feature | Effort |
|---|---|
| Onboarding redesign with consent | 3 |
| Welcome flow simplification | 2 |
| Tab cleanup (14 → 9) + sub-menus | 2 |
| Error boundary + offline mode | 2 |
| Analytics setup (PostHog) | 1 |
| Sentry error tracking | 1 |
| QA + bug fixes | 5 |
| Beta deployment | 2 |

#### Phase 1 — DEFERRED (do NOT build)

```
✗ Community shorts (videos)
✗ Community profiles + groups
✗ CreateShort feature
✗ Flashboard / leaderboards
✗ Live voice chat (Gemini Live API)
✗ Custom user-created trackers
✗ Native audio TTS
✗ Image generation for non-recipes
✗ Empty stub components (cleanup only)
```

**Total Phase 1 effort:** ~85-95 dev-days = ~17-19 weeks for 1 dev OR 8-10 weeks for 2 devs.

---

### 8.2 Phase 2 — Engagement & retention (Month 3-6)

**Goal:** 500-1000 paying users, retention 60%+ at 30 days.

| Feature | Effort | Impact |
|---|---|---|
| AI Health Coach text chat (no Live API) | 5 | Retention |
| Journal (existing, polish) | 2 | Retention |
| Saved plans library | 3 | Engagement |
| Recipe browser (curated DB, 200+ recipes) | 8 | UX |
| Custom recipes feature | 3 | Personalization |
| Progress photos with privacy | 4 | Motivation |
| Weekly auto wellness report | 3 | Stickiness |
| Health Connect deep integration | 5 | Auto data |
| Apple HealthKit (PWA → native) | 8 | iOS |
| Mood ↔ food correlation insights | 5 | Differentiator |
| Family plans (1 sub, 4 users) | 6 | LTV |
| Referral program (1 month free) | 4 | CAC reduce |
| **Community Phase 2 (groups only, no shorts)** | 10 | Network effect |

---

### 8.3 Phase 3 — Premium & scale (Month 6+)

| Feature | Effort | Tier |
|---|---|---|
| **Pro tier teleconsult booking** | 8 | Pro |
| **CGM integration (Stelo, Abbott Lingo)** | 12 | Pro |
| **Native iOS app** | 30 | All |
| **Native Android app** | 25 | All |
| Restaurant menu (Zomato/Swiggy data) | 10 | Premium+ |
| Genetic nutrigenomics (LSP-tier) | 8 | Pro |
| B2B clinic dashboard | 25 | Enterprise |
| Insurance partnership integration | 15 | Enterprise |
| AI scheduling assistant | 5 | All |
| Advanced analytics for Pro | 5 | Pro |

---

## 9. UI/UX Architecture

### 9.1 Information architecture (target)

```
Bottom tab bar (always visible) — 5 tabs:
  [🏠 Home]  [🍽 Log]  [🤖 Coach]  [📊 Track]  [👤 Me]

Home (Dashboard):
  - Streak banner
  - Today's plan summary
  - Quick log buttons
  - Daily lesson card
  - Reminder widget
  - Wellness score

Log:
  - Camera (default action)
  - Barcode
  - Search/text
  - Recent meals
  - Today's totals

Coach:
  - Chat interface
  - Suggested topics
  - Voice input button

Track:
  - Health metrics graphs
  - Lab reports
  - Reminders
  - Progress photos

Me (profile):
  - Profile + health info
  - Subscription
  - Settings (language, theme, notifications)
  - Daily lessons archive
  - Saved plans
  - Recipes
  - Achievements
  - Privacy & data
  - Help
```

### 9.2 Design tokens

| Token | Value | Use |
|---|---|---|
| Primary | `#208080` (teal, from PDF) | Brand |
| Primary dark | `#1a6475` | Hover |
| Success | `#22c55e` | Positive metrics |
| Warning | `#f59e0b` | Caution |
| Error | `#ef4444` | Danger |
| Background | `#fcfcf9` | Page bg |
| Surface | `#ffffff` | Card bg |
| Text | `#1f2121` | Primary text |
| Text secondary | `#626c7c` | Secondary |
| Border | `#e5e7eb` | Dividers |
| Font | System UI | Optimal mobile |
| Radius | 8px | Cards |

### 9.3 Accessibility requirements

- WCAG 2.1 AA target
- Touch targets ≥ 44x44px
- Color contrast ≥ 4.5:1 for text
- Screen reader labels on all icons
- Keyboard navigation
- Font size scalable (rem-based)
- Hindi/Telugu/Kannada/Tamil text rendering tested

### 9.4 Mobile-first breakpoints

| Breakpoint | Width | Devices |
|---|---|---|
| `sm` | 640px | Large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Desktop |
| `xl` | 1280px | Wide desktop |

90% traffic expected on `< sm`. Design for that.

---

## 10. Backend Architecture

### 10.1 API design

**Base URL:** `https://api.zoronutridiet.com/v1`

**Auth:** Bearer JWT in `Authorization` header. Refresh token via httpOnly cookie.

**Response shape (consistent):**
```json
{
  "ok": true,
  "data": { ... },
  "meta": { "request_id": "abc123" }
}
// Errors:
{
  "ok": false,
  "error": { "code": "VALIDATION_FAILED", "message": "...", "fields": [...] },
  "meta": { "request_id": "abc123" }
}
```

### 10.2 Endpoints (Phase 1)

```
POST   /auth/signup              { email|phone, otp_session_id, otp }
POST   /auth/login               { email|phone, otp_session_id, otp }
POST   /auth/otp/request         { email|phone }
POST   /auth/refresh
POST   /auth/logout

GET    /me                       Current user profile
PATCH  /me                       Update profile
DELETE /me                       Soft-delete account (30-day grace)

GET    /me/health                Health profile
PATCH  /me/health

POST   /diet-plans               Generate (with cache check)
GET    /diet-plans               List
GET    /diet-plans/:id
POST   /diet-plans/:id/save
DELETE /diet-plans/:id

POST   /meal-logs                Log meal (text)
POST   /meal-logs/photo          Log meal (photo)
POST   /meal-logs/barcode        Log meal (barcode)
GET    /meal-logs?date=YYYY-MM-DD

POST   /exercise-logs
GET    /exercise-logs

POST   /health-metrics           Manual entry
GET    /health-metrics?type=...&from=...&to=...

POST   /lab-reports              Upload + analyze
GET    /lab-reports
GET    /lab-reports/:id

POST   /reminders
GET    /reminders
PATCH  /reminders/:id
DELETE /reminders/:id

GET    /streaks/me               Current streak
GET    /lessons/today            Today's lesson
POST   /lessons/:id/complete

POST   /coach/chat               AI Coach message

GET    /subscriptions/me
POST   /subscriptions/checkout   Razorpay checkout session
POST   /subscriptions/webhook    Razorpay events

POST   /dpdpa/consent
GET    /dpdpa/consent
POST   /dpdpa/export             Trigger data export (email link in 7d)
POST   /dpdpa/breach             Internal: log breach

GET    /content/recipes          Curated recipe DB (paginated)
GET    /content/recipes/:id
```

### 10.3 Background jobs (BullMQ)

- `daily_streak_check` — runs at midnight per user TZ, increment/break streaks
- `weekly_wellness_report` — generate every Sunday
- `dpdpa_export` — process data export request
- `dpdpa_purge` — delete soft-deleted accounts after 30 days
- `subscription_expiry_warning` — 3 days before renewal
- `reminder_dispatch` — every minute, check due reminders → FCM push
- `lab_report_analysis` — async after upload

---

## 11. Security & DPDPA Compliance

### 11.1 DPDPA 2023 + DPDP Rules 2025 — Mandatory

**Status:** In force since Jan 3, 2025. Penalties up to ₹250 crore. Non-negotiable.

#### Required implementations

| Requirement | Implementation |
|---|---|
| **Granular consent** | Onboarding has 6-8 separate checkboxes (data processing, AI analysis, communications, research, third-party share, cookies, etc.) |
| **Consent revocation** | Settings → Privacy → revoke each consent independently |
| **Data export** | Settings → Privacy → "Download my data" button → email link in 7 days |
| **Account deletion** | Settings → Privacy → "Delete my account" → 30-day grace period → full purge |
| **Data localization** | All servers in Mumbai/Hyderabad AWS regions |
| **DPO appointment** | DPO-as-Service contract (~₹15-30K/month) — Phase 1 launch requirement |
| **Annual DPIA** | Documented data flows, risk register, mitigations |
| **Breach notification** | Process to report to Data Protection Board within 72 hours |
| **Privacy policy** | All 4 languages, plain-language version + legal version |
| **Children consent** | Parents verified for under-18 |
| **Cookie consent** | Banner with granular controls |

#### Code-level requirements

```typescript
// Every API call that processes health data must check:
async function processWithConsent(userId: string, purpose: ConsentPurpose, fn: () => Promise<T>) {
  const consent = await getConsent(userId, purpose);
  if (!consent || consent.revoked_at) {
    throw new ConsentError(`User has not granted consent for ${purpose}`);
  }
  await auditLog(userId, 'data_processed', { purpose });
  return fn();
}
```

### 11.2 Drugs and Magic Remedies Act, 1954

**Risk:** Cannot claim cure for diabetes, fatty liver, BP, cancer, infertility.

**Code-level filter:** Banned phrases checker on AI output:
```typescript
const BANNED_PHRASES = [
  /cure[s]? (diabetes|cancer|fatty liver|hypertension)/i,
  /reverse[s]? (diabetes|disease)/i,
  /without medication/i,
  /miracle/i,
  /guaranteed (result|cure)/i
];

function sanitizeAIOutput(text: string): string {
  for (const pattern of BANNED_PHRASES) {
    if (pattern.test(text)) {
      // Log incident, replace with safe alternative
      logSafetyIncident(text, pattern);
      text = text.replace(pattern, 'support metabolic health');
    }
  }
  return text;
}
```

**User-facing copy guideline:**
| ❌ Banned | ✅ Safe alternative |
|---|---|
| Reverse diabetes | Support metabolic health |
| Cure fatty liver | Improve liver markers |
| Without medication | Complement medical care |
| Lose weight fast | Sustainable weight management |
| Heal disease | Address contributing factors |

### 11.3 Telemedicine Guidelines (Pro tier only)

If Pro tier launches with doctor consults:
- Doctor must be MCI/NMC registered ✅
- Cannot prescribe scheduled drugs (List X) via video
- Maintain consultation records 3+ years
- Disclaimer: "First consult should be in-person"
- Consent for telemedicine recorded separately

### 11.4 Application security

| Layer | Control |
|---|---|
| Network | HTTPS only, HSTS, TLS 1.3 |
| Auth | JWT with 15-min expiry + refresh token rotation |
| Passwords | OTP-based; if password ever added: argon2id |
| API | Rate limiting (10 req/sec per user) |
| Input | Server-side validation with zod |
| SQL injection | Prisma ORM (parameterized) |
| XSS | React escape by default + DOMPurify for any innerHTML |
| CSRF | SameSite cookies + CSRF tokens for state-changing |
| Secrets | AWS Secrets Manager, no env files in repo |
| File upload | Type/size validation, virus scan (ClamAV) |
| Logging | No PII in logs; structured JSON; 30-day retention |
| Backups | Daily encrypted, 30-day retention, tested monthly |

### 11.5 Cyber insurance

- Provider: Coalition, Zurich, or HDFC ERGO
- Cover: ₹5 crore minimum
- Premium: ~₹50-60K/year
- Required by: Investors, big enterprise B2B contracts

---

## 12. Pricing & Subscription Model

### 12.1 Tiers

| Tier | Monthly | Annual | Annual savings | Target audience |
|---|---|---|---|---|
| **Free Trial** | 7 days | — | — | All new signups |
| **Standard** | ₹499 | ₹3,999 | 33% (₹2K savings) | Self-motivated chronic disease patients |
| **Premium** | ₹999 | ₹7,999 | 33% (₹3.9K savings) | Active chronic disease management |
| **Pro** | ₹2,499 | ₹19,999 | 33% (₹10K savings) | Serious cases — monthly doctor teleconsult |

### 12.2 Feature gates

| Feature | Free Trial | Standard | Premium | Pro |
|---|---|---|---|---|
| Diet plan generation | ✅ 1 plan | ✅ 4/mo | ✅ Unlimited | ✅ Unlimited |
| Food logging (text) | ✅ Limited (10/day) | ✅ Unlimited | ✅ Unlimited | ✅ Unlimited |
| Photo meal logging | ✅ 5/day | ✅ 10/day | ✅ 30/day | ✅ Unlimited |
| Barcode scanner | ✅ | ✅ | ✅ | ✅ |
| Exercise logging | ✅ | ✅ | ✅ | ✅ |
| AI Coach chat | ✅ 5 msgs/day | ✅ 20/day | ✅ 100/day | ✅ Unlimited |
| Health monitor | ✅ Basic | ✅ Full | ✅ Full | ✅ Full + advanced |
| Medical report analysis | ✅ 1 report | ✅ 2/mo | ✅ 5/mo | ✅ Unlimited |
| Reminders | ✅ 3 | ✅ Unlimited | ✅ Unlimited | ✅ Unlimited |
| Daily lessons | ✅ Day 1-7 | ✅ All | ✅ All + audio | ✅ All + audio + transcript |
| Streaks + achievements | ✅ | ✅ | ✅ | ✅ |
| Recipe browser | ✅ 20 recipes | ✅ 100+ | ✅ All + custom AI | ✅ All + custom AI |
| Wearable sync | ❌ | ✅ | ✅ | ✅ |
| Weekly wellness report | ❌ | ❌ | ✅ | ✅ |
| Progress photos | ❌ | ✅ 4/mo | ✅ Unlimited | ✅ Unlimited |
| Family plan (4 users) | ❌ | ❌ | ❌ | ✅ |
| **Monthly doctor teleconsult** | ❌ | ❌ | ❌ | ✅ 30-min |
| **Lab report deep analysis** | ❌ | ❌ | ❌ | ✅ |
| **Custom protocol** | ❌ | ❌ | ❌ | ✅ |
| **Priority support** | ❌ | ❌ | ✅ Email | ✅ WhatsApp + email |

### 12.3 Pricing logic

**Why ₹2,499 Pro tier matters:**
- Anchors Premium ₹999 as "great value"
- Captures users who'd otherwise pay ₹15K+ at Sugar.fit
- Justifies founder's clinical credibility
- Higher ARPU = better unit economics

**Trial → conversion strategy:**
- Day 1: Onboarding + 1st diet plan
- Day 3: First lab report analysis offered
- Day 5: Streak at risk reminder
- Day 6: Conversion email with discount
- Day 7: Hard paywall

Target: 30%+ trial → paid conversion.

---

## 13. Monetization & Revenue Projection

### 13.1 Revenue model

Primary: **Subscriptions** (95% of revenue)
Secondary: **B2B clinic licensing** (Phase 3+)
Future: **Affiliate** (supplements, lab tests) — only if aligned with brand

### 13.2 Year 1 projection (conservative)

| Month | Total users | Trials | Standard | Premium | Pro | MRR |
|---|---|---|---|---|---|---|
| 1 | 100 | 100 | 0 | 0 | 0 | ₹0 |
| 2 | 300 | 200 | 60 | 30 | 10 | ₹85K |
| 3 | 600 | 300 | 150 | 80 | 25 | ₹2.18L |
| 4 | 1000 | 400 | 280 | 140 | 40 | ₹3.79L |
| 6 | 2000 | 500 | 600 | 280 | 80 | ₹7.78L |
| 9 | 3500 | 700 | 1000 | 500 | 150 | ₹13.74L |
| 12 | 5000 | 800 | 1500 | 800 | 250 | ₹21.30L |

**Year 1 ARR target:** ~₹2 crore
**Year 2 target:** ~₹8-10 crore (with native apps + Phase 3 features)

### 13.3 Unit economics (at 1000 paying users — month 4)

| Metric | Value |
|---|---|
| Standard users | 280 × ₹499 = ₹1.40L |
| Premium users | 140 × ₹999 = ₹1.40L |
| Pro users | 40 × ₹2,499 = ₹1.00L |
| **MRR** | **₹3.80L** |
| **ARR** | **₹45.6L** |
| Avg ARPU | ₹380/mo |
| CAC target | ≤ ₹500 |
| LTV (24-mo retention 50%) | ~₹4,500 |
| LTV:CAC | 9:1 ✅ |
| Gross margin | 86% (after AI + ops costs) |

### 13.4 Cost projection (1000 paying users)

| Cost item | Monthly |
|---|---|
| AWS hosting (compute + DB + cache) | ₹8K |
| Gemini AI calls | ₹35K |
| Razorpay fees (2%) | ₹15K |
| Email/SMS | ₹4K |
| Sentry + PostHog | ₹2K |
| **DPDPA compliance (DPO + DPIA)** | ₹20K |
| **Legal retainer** | ₹12K |
| **Cyber insurance (annualized)** | ₹5K |
| Phone OTP (MSG91) | ₹3K |
| Salaries (will dominate later) | TBD |
| **Total opex (excl salary)** | **~₹1.04 lakh** |

**Gross margin at 1000 users:** ₹3.80L - ₹1.04L = ₹2.76L (~73%)

---

## 14. Go-to-Market Strategy

### 14.1 Founder's unmatched assets

1. **Book in 4 languages** (English, Hindi, Telugu, Kannada) — direct user funnel
2. **Asia Book of Records + awards** — credibility for press + ads
3. **Documented case studies** (HbA1c 15.9 → normalized) — testimonial gold
4. **Davanagere clinic** — Pro tier teleconsult capacity + offline referrals
5. **YouTube/social presence** — content engine ready

### 14.2 Launch sequence

**Phase 1 launch (Week 8-12):**

| Week | Milestone | Audience | Channel |
|---|---|---|---|
| 8-9 | Internal QA | Team | Internal |
| 9-10 | **Beta** | 50 existing patients | WhatsApp + clinic visit |
| 10-11 | Refine based on beta feedback | - | - |
| 11-12 | **Soft launch — Telugu** | Telugu book readers | Book mailing list, Telugu YouTube creators |
| 13-16 | **Hindi market launch** | Hindi book readers | Hindi influencers, regional press |
| 17-20 | **Kannada market launch** | Kannada readers | Karnataka local channels |
| 20+ | **Pan-India** | All chronic disease patients | Performance ads, Google/Meta |

### 14.3 Content marketing

Leverage book IP:
- Daily Instagram reels: 1 lesson from book per day, 4 languages
- YouTube: weekly long-form (founder Q&A, case study)
- WhatsApp broadcast: opt-in daily lesson + recipe
- Blog: SEO for "diabetes diet Hindi", "PCOS food Telugu", etc.

### 14.4 Referral program (Phase 2)

- Refer a friend → both get 1 month Standard free
- Pro tier referrals → ₹500 cashback
- Doctor referrals → revenue share (Phase 3)

### 14.5 PR & credibility

- Press release on Asia Book of Records
- Health column in regional dailies
- Speaking at health-tech conferences
- Medical association partnerships

---

## 15. Team Structure & Hiring Plan

### 15.1 Phase 1 team (Week 1-8)

| Role | Count | Cost/mo (full-time eq) |
|---|---|---|
| Tech Lead / Senior Full-stack | 1 | ₹2-3L |
| Frontend Developer (React) | 1 | ₹1-1.5L |
| Backend Developer (Node) | 1 | ₹1-1.5L |
| UI/UX Designer (part-time) | 0.5 | ₹50-75K |
| QA Engineer (part-time) | 0.5 | ₹40-60K |
| Founder (Dr. Srinivas) | 1 | content + clinical oversight |
| **Total monthly burn** | **5 FTE** | **~₹6-8L/month** |

**8-week dev cost:** ~₹12-16 lakh (people) + ₹2-3 lakh (infra/tools/legal/design)

### 15.2 Phase 2 additions (Month 3-6)

- Mobile developer (React Native) — for native apps
- Content writer (4 languages) — for daily lessons
- DevOps engineer (part-time)
- Customer success specialist

### 15.3 Phase 3 additions (Month 6+)

- Growth marketer (performance ads)
- Sales lead (B2B clinics)
- Doctor coordinator (Pro tier teleconsults)
- Data analyst

### 15.4 External partners

| Service | Cost |
|---|---|
| DPO-as-Service | ₹15-30K/mo |
| Legal counsel (health-tech retainer) | ₹10-15K/mo |
| Translator (4 languages, ongoing) | ₹20K/mo |
| Designer (Figma, on retainer) | ₹50K/mo or per-project |

---

## 16. Timeline & Milestones

### 16.1 Phase 1 Gantt (8 weeks)

```
Week:           1   2   3   4   5   6   7   8
Foundation     ███████
Core features      ███████████████
Compliance                    █████████
Monetization                   ███████
Polish & QA                          █████
Beta deploy                                █

Critical path:
W1: Backend + Auth setup
W2: Tailwind, i18n, rebrand
W3-5: All Phase 1B features
W6-7: DPDPA + Razorpay
W8: QA + beta deploy
```

### 16.2 Phase 1 milestones

| Week | Milestone | Deliverable |
|---|---|---|
| 2 | Foundation done | Auth working, 1 test user logged in |
| 4 | Core MVP demo | Diet plan + food log + photo log working |
| 6 | Compliance review | Privacy policy approved by lawyer |
| 7 | Razorpay test | First test payment in sandbox |
| 8 | **Beta-ready** | App deployed to staging URL, 50 beta invites sent |

### 16.3 Year 1 quarterly goals

| Quarter | Goal |
|---|---|
| Q1 (Mo 1-3) | Phase 1 ship + Telugu beta + 300 users |
| Q2 (Mo 4-6) | Phase 2 ship + Hindi launch + 2000 users + ₹7L MRR |
| Q3 (Mo 7-9) | Native iOS + Kannada + 3500 users + ₹13L MRR |
| Q4 (Mo 10-12) | Native Android + Pro tier doctor consults + 5000 users + ₹21L MRR |

---

## 17. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Gemini API price increase | Medium | High | Multi-provider abstraction; cache aggressively |
| DPDPA enforcement penalty | Low (if compliant) | Critical | Hire DPO, do DPIA, cyber insurance |
| Drug claims lawsuit | Medium | Critical | Banned phrases filter, lawyer review of all copy |
| HealthifyMe price war | High | Medium | Don't compete on price — own root cause category |
| Founder bandwidth (clinic + app) | High | High | Hire content writer, project manager |
| Tech debt from MVP shortcuts | High | Medium | Reserve 20% Phase 2 capacity for refactor |
| User data breach | Medium | Critical | Cyber insurance, breach response plan, AWS best practices |
| Razorpay payment failures | Medium | High | Monitoring, retry logic, fallback to Stripe |
| Slow translation quality | Medium | Medium | Native speaker reviewers, not just AI translation |
| Pro tier doctor capacity | Medium | High | Cap Pro signups at 100/month till team scales |
| Negative book→app reviews | Low | Medium | Beta feedback loop, careful onboarding |
| iOS native dev delays | High | Medium | PWA-first, native is Phase 3 not 1 |
| AI hallucination in medical advice | High | Critical | Always include disclaimer, human review for Pro reports |

---

## 18. Success Metrics (KPIs)

### 18.1 Product metrics

| Metric | Phase 1 target | Phase 2 target | Phase 3 target |
|---|---|---|---|
| Daily Active Users (DAU) | 100 | 800 | 2500 |
| 7-day retention | 40% | 55% | 65% |
| 30-day retention | 25% | 40% | 50% |
| Trial → paid conversion | 20% | 30% | 35% |
| Avg meals logged/user/day | 1.5 | 2.5 | 3.5 |
| Photo log share | 30% | 50% | 70% |
| AI Coach engagement | 30% WAU | 50% WAU | 60% WAU |

### 18.2 Business metrics

| Metric | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|
| MRR | ₹50K | ₹7L | ₹21L |
| ARPU | ₹350 | ₹400 | ₹450 |
| CAC | ₹600 | ₹500 | ₹400 |
| LTV | ₹3,000 | ₹4,500 | ₹6,000 |
| LTV:CAC | 5:1 | 9:1 | 15:1 |
| Gross margin | 70% | 75% | 82% |
| Churn (monthly) | 12% | 8% | 5% |

### 18.3 Health/clinical metrics (unique to us)

Track these to prove "Heal From The Root" works:
- % users with logged HbA1c improvement after 90 days
- % users with weight reduction (where goal)
- % users reporting medication reduction (Pro tier, doctor-supervised only)
- NPS by chronic condition cohort

---

## 19. Open Decisions Needed (from Founder)

These need answers before/during Phase 1:

| # | Question | Decision needed by |
|---|---|---|
| 1 | DPO-as-Service vendor (Sify, Tsaaro, others)? | Week 6 |
| 2 | Legal counsel firm for retainer? | Week 4 |
| 3 | Cyber insurance provider? | Week 8 |
| 4 | Brand assets (logo, color palette finalized)? | Week 2 |
| 5 | Trademark application for "Zoro NutriDiet"? | Week 4 |
| 6 | Pro tier teleconsult — which clinic doctors join? | Week 8 |
| 7 | Photo recognition AI: Gemini Vision or Foodvisor API? | Week 3 |
| 8 | Translation: in-house or service (e.g., Smartling)? | Week 2 |
| 9 | Daily lessons content: who adapts book chapters? | Week 4 |
| 10 | Beta patient list (50 names + WhatsApp consent)? | Week 7 |
| 11 | Founder's brand language strategy — alignment doc | Week 2 |
| 12 | Domain name + email setup | Week 1 |
| 13 | Bank account for Razorpay merchant | Week 6 |
| 14 | GST registration | Week 6 |

---

## 20. Reference: Codebase Migration Plan

### 20.1 What stays from current code

```
✅ App.tsx (refactor for new tab structure)
✅ AppContext.tsx (extend for new state)
✅ Header, UserInputForm, DietPlanDisplay
✅ FoodLogger, ExerciseLogger
✅ Journal, Recipes, Reminders
✅ HealthMonitor, MedicalReceipts, ReportAnalyzer
✅ Onboarding, WelcomeFlow (redesign)
✅ ProfileModal (extend)
✅ services/geminiService.ts (refactor for backend proxy)
✅ services/healthService.ts (replace with API client)
✅ types.ts (extend)
✅ Achievements, Challenges, SavedPlans
✅ AIWorkoutSuggester, Chatbot, Dashboard
```

### 20.2 What gets deleted

```
❌ Community.tsx
❌ CommunityProfile.tsx
❌ CommentsModal.tsx
❌ CreateShort.tsx
❌ ShortVideoPlayer.tsx
❌ Flashboard.tsx
❌ Assistant.tsx (empty stub)
❌ FitnessVideos.tsx (empty stub)
❌ Insights.tsx (empty stub)
❌ VoiceSetupModal.tsx (use browser TTS)
❌ Dashboard.tsx (root-level duplicate)
```

### 20.3 What gets added

```
🆕 PhotoMealLogger.tsx
🆕 BarcodeScanner.tsx
🆕 HealthConnectSync.tsx
🆕 StreakCard.tsx
🆕 DailyLessonCard.tsx
🆕 WaterTracker.tsx
🆕 SleepTracker.tsx
🆕 DPDPAConsent.tsx
🆕 DataExportPortal.tsx
🆕 AccountDeletionFlow.tsx
🆕 RazorpayCheckout.tsx
🆕 ProgressPhotos.tsx
🆕 WeeklyReport.tsx
🆕 BottomTabBar.tsx (new navigation)
🆕 SubMenuDrawer.tsx (for moved tabs)
🆕 lib/api-client.ts (replaces direct Gemini calls)
🆕 lib/i18n.ts
🆕 lib/analytics.ts (PostHog)
🆕 hooks/useStreak.ts
🆕 hooks/useDailyLesson.ts
🆕 hooks/useHealthConnect.ts
```

### 20.4 Backend repo structure (new)

```
zoro-api/
├── src/
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   ├── diet-plans.ts
│   │   ├── meal-logs.ts
│   │   ├── exercise-logs.ts
│   │   ├── health-metrics.ts
│   │   ├── lab-reports.ts
│   │   ├── reminders.ts
│   │   ├── streaks.ts
│   │   ├── lessons.ts
│   │   ├── coach.ts
│   │   ├── subscriptions.ts
│   │   ├── dpdpa.ts
│   │   └── content.ts
│   ├── services/
│   │   ├── gemini.service.ts
│   │   ├── razorpay.service.ts
│   │   ├── fcm.service.ts
│   │   ├── email.service.ts
│   │   ├── s3.service.ts
│   │   └── cache.service.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── consent.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   └── audit.middleware.ts
│   ├── jobs/
│   │   ├── streak-check.job.ts
│   │   ├── wellness-report.job.ts
│   │   ├── dpdpa-purge.job.ts
│   │   └── reminder-dispatch.job.ts
│   ├── prisma/
│   │   └── schema.prisma
│   └── index.ts
├── package.json
├── tsconfig.json
├── Dockerfile
└── README.md
```

---

## 21. Glossary (for non-tech readers)

| Term | Hindi/simple meaning |
|---|---|
| API | Aap aur server ke beech ka phone call |
| Backend | Server pe chalne wala code (data store, AI calls) |
| Frontend | App ka jo dikhta hai (UI) |
| Component | UI ka chhota piece (jaise button, card) |
| Database | Data store karne ki jagah (PostgreSQL) |
| Cache | Tezi ke liye data ki copy (Redis) |
| OTP | Phone/email pe aane wala code |
| JWT | Login token (jaise ticket) |
| PWA | Progressive Web App — phone pe install ho jaata hai bina app store ke |
| CGM | Continuous Glucose Monitor — sugar level ka sensor |
| FCM | Firebase Cloud Messaging — push notifications |
| Razorpay | Payment gateway India ke liye |
| DPDPA | Digital Personal Data Protection Act — India ka privacy law |
| DPO | Data Protection Officer |
| DPIA | Data Protection Impact Assessment |
| MRR | Monthly Recurring Revenue |
| ARR | Annual Recurring Revenue |
| ARPU | Average Revenue Per User |
| CAC | Customer Acquisition Cost |
| LTV | Lifetime Value |
| Churn | Users jo subscription cancel kar dete hain |
| MVP | Minimum Viable Product — sabse chhota launchable version |
| HMR | Hot Module Reload — code change turant dikhta hai |
| ORM | Database access library (Prisma) |
| CDN | Content Delivery Network — fast loading globally |
| TLS/HTTPS | Secure connection |
| OAuth | Login via Google/Facebook |

---

## 22. Appendix: Decision Log

| Date | Decision | Reason |
|---|---|---|
| 2026-05-10 | Defer all community features to Phase 2 | Network effect needs 10K+ users; off-mission for chronic disease focus |
| 2026-05-10 | Replace Gemini Live API with browser TTS | ~₹15K/mo cost saving; equivalent UX |
| 2026-05-10 | Tab structure: 14 → 5 bottom tabs + sub-menus | Mobile UX best practice; reduce cognitive load |
| 2026-05-10 | Phase 1 PWA only, native in Phase 3 | Faster ship; 80% of value at 30% of cost |
| 2026-05-10 | Pricing: ₹499/₹999/₹2,499 with 33% annual discount | Anchors against HealthifyMe + Sugar.fit |
| 2026-05-10 | DPO-as-Service over in-house | Cost-effective for Phase 1 scale |
| 2026-05-10 | 4 languages first (EN/HI/TE/KN) | Founder's book languages, focus over breadth |

---

## 23. How This Document Stays Alive

1. **Owner:** Tech Lead (when hired). Until then: Founder + ChatGPT/Claude assistance.
2. **Review cadence:** Every 2 weeks during Phase 1, monthly after.
3. **Update triggers:** Major scope change, regulation change, pivot, post-mortem.
4. **Versioning:** Increment minor for additions (1.1, 1.2), major for direction shifts (2.0).
5. **Source of truth:** This file is the SINGLE source of truth for the team. Any conflict between code/Slack/this doc → update this doc.

---

**End of Architecture Blueprint v1.0**

*Founder note (Hindi/Hinglish):* Sir, yeh document aapke pure project ka master blueprint hai. Developer team ko isi document se kaam karna hoga. Agar koi confusion ho ya update chahiye, mujhe bolo — main isi file mein update kar sakta hoon. Yeh document jeeta-jagta hai, time ke saath update hoga.

**Aap kya karna chahte ho first?**
- Document ko PDF/Word mein convert karein print/share ke liye?
- Kisi specific section ko expand karein?
- Code-level changes shuru karein (rebrand, tab cleanup, etc.)?
- Beta patient list + WhatsApp template banayein?

