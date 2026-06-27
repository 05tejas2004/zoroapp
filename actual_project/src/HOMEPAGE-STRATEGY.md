# 🏠 Homepage Strategy — Zoro NutriDiet

**Date:** 2026-05-21
**Author:** Per Sir's directive — audit homepage features by API dependency, plan placement

---

## ⚠️ STATUS UPDATE — 2026-06-02 (R102+ Light v1 Final)

**This document was written before Light v1 was fully realized. As of 2026-06-02, Sir's directive is FINAL:**

- ✅ **Zero AI / Zero API / Zero cloud** for all runtime features (only OpenFoodFacts barcode lookup permitted — no API key needed)
- ❌ **Gemini Tier 2 + Tier 3 plans below are HISTORICAL/Pro v2 FUTURE roadmap only** — NOT current implementation
- ❌ **`VITE_API_KEY` env var no longer used** — `vite.config.ts` `define` block hardened to prevent any API key injection into bundle
- ❌ **No "Settings → API Key" page exists** — was never built; not on Light v1 roadmap
- ❌ **No "AI features available — add API key" hints in UI** — would be misleading per Rule 5 patient safety
- ✅ **All 44 features work 100% offline** with zero external dependencies (other than OpenFoodFacts which gracefully degrades)
- ✅ **`useConsents.ts` `ai_analysis` consent REMOVED** (2026-06-02) — was misleading patients to consent for AI data sharing that doesn't actually happen

**For current state, see:**
- `App.tsx` (Bundle G removal comments)
- `vite.config.ts` (hardening commentary)
- `MEMORY.md` Rule 4 (clinical framework lock)

**The Gemini Tier 2/3 content below is preserved for Pro v2 reference only. Do NOT take it as current architecture.**

---

## 🎯 Strategic Principle (HISTORICAL — Pro v2 Reference Only)

> **"Local-first features show first. AI-enhanced features show next with graceful degradation. Premium-only features show last with clear 'API setup' indicators."**

The app must look **complete and useful** without any API key. Users with API keys see enhanced features layered on top — never broken or empty.

**Light v1 reality (2026-06-02):** Only Local-first features are built. All "AI-enhanced" tiers below are deferred to Pro v2 indefinitely.

---

## 1. API Dependency Audit

### 🟢 TIER 1 — Works 100% WITHOUT any API key (Pure local)

| Feature | How it works | Data source |
|---|---|---|
| 50 Daily Lessons (HTML + MP3) | Static files in `/public/lessons/` | Bundled |
| Biological Clock (Organs/Vedic/Modern) | Time-based local rendering | Current time |
| Water Tracker | localStorage glass counter | Local |
| Sleep Tracker | localStorage bedtime/waketime | Local |
| Fasting Tracker | localStorage last-meal calc | Local |
| Symptom Tracker | localStorage forms | Local |
| Streak Counter | Calculated from `dailyLogs` | Local |
| Reminders | localStorage + browser Notification API | Local |
| Manual Food Logging (text) | Type → save to localStorage | Local |
| Manual Exercise Logging (text) | Type → save to localStorage | Local |
| Weight / BP / BG / Mood entries | localStorage | Local |
| 90-Day Protocol Calendar | localStorage day tracker | Local |
| Plate Builder | Drag-drop UI, saves to localStorage | Local |
| Achievements / Challenges | Local logic, localStorage | Local |
| Health Monitor charts | Recharts on localStorage data | Local |
| Doctor PDF Report generation | jsPDF on localStorage data | Local |
| Local Diet Plan | Rule-based generator in `localDietService.ts` | Local logic |
| Recipe Browser (static DB) | Bundled recipe data | Local |
| Workout Library (static) | Bundled workout data | Local |
| Journal entries | localStorage | Local |
| Mood Calendar | localStorage | Local |
| Step / Habit tracker | localStorage | Local |
| Supplement Advisor | Rule-based logic in `supplementPrescriptionEngine.ts` | Local |
| Lab Report OCR (basic) | Tesseract.js (client-side OCR) | Local |
| Lesson Audio (Tier-3 Web Speech) | Browser's built-in TTS | Browser |
| 50-Lesson Premium MP3s | Pre-generated Edge TTS files | Bundled |

### 🟡 TIER 2 — Graceful Degradation (Better with API, usable without)

| Feature | Without API key | With API key |
|---|---|---|
| Lesson Audio | Web Speech (Tier 3) — robotic but functional | Tier 1 MP3 (Neerja Indian English premium) |
| Today's Meal Hero | Shows last manual log + lesson tips | Adds AI nutrition insights |
| Morning Briefing | Hidden OR shows static rotating tip | AI-generated personalised briefing + voice |
| Quick Action: Log Photo Meal | Shows "Type description instead" fallback | Gemini Vision parses photo → meal log |
| AI Coach (Chatbot) | Shows FAQ / rule-based answers | Full Gemini chat with streaming |
| Barcode Scanner | OpenFoodFacts lookup (FREE, no key) | + Gemini enrichment for missing data |

### 🔴 TIER 3 — Premium Features (API REQUIRED · show "Setup Required" badge)

| Feature | API needed | Why required |
|---|---|---|
| AI Diet Plan Generator | Gemini | Personalised meal plans require generation |
| AI Workout Suggester | Gemini | Personalised routines |
| AI Symptom Advisor Report | Gemini | Clinical-style reasoning |
| Photo Lab Report Analyzer | Gemini Vision | OCR + interpretation |
| AI Recipe Generation | Gemini | Custom recipe creation |
| Recipe Image Generation | Gemini Imagen | Visual generation |
| Fridge Photo → Recipes | Gemini Vision | Image understanding |
| Weekly Wellness Report (full) | Gemini | Synthesis across data |
| Live Voice Coach | Gemini Live API | Real-time voice |
| Daily Personalised Insight | Gemini | Context-aware |
| Health Topic Dialogues | Gemini | Multi-turn explanations |

---

## 2. External APIs / Integrations Inventory

| Service | Required for | Cost | Setup |
|---|---|---|---|
| **Gemini API** (Google AI Studio) | All AI features (Tier 2+3) | Free tier generous · paid scales | `VITE_API_KEY` env var |
| **OpenFoodFacts** | Barcode → food info | 100% FREE · no key | Just fetch from API URL |
| **Microsoft Edge TTS** | Premium lesson audio (already pre-generated) | 100% FREE · no key | Already done |
| **Web Speech API** | Tier-3 TTS fallback | FREE · browser built-in | Always available |
| **Tesseract.js** | Lab report OCR (client-side) | FREE · bundled | Already in deps |
| Browser Notification API | Reminders push | FREE · browser built-in | Permission prompt |
| LocalStorage | All user data persistence | FREE · 5-10MB per origin | Built-in |

**Future infrastructure (Phase 2+ per Sir's directive · NOT NOW)**:
- ❌ Backend API (Node/Express) — defer until app is "successfully running"
- ❌ PostgreSQL — defer
- ❌ Razorpay payments — defer
- ❌ OTP via SMS / Email — defer
- ❌ FCM push notifications — defer (use browser notifications meanwhile)

---

## 3. Proposed Homepage Layout — Strategic Placement

### Design pattern
- **Above the fold** = Tier 1 (always works) — never empty
- **Below the fold (scrollable)** = Tier 2/3 with graceful badges
- **API-required features** = always shown but with subtle "Setup" CTA or local fallback

### Layout (top → bottom · mobile-first)

```
┌─────────────────────────────────────────────────────────┐
│  1. 👋 GREETING HERO                          [TIER 1] │
│     Name · Today's date · Streak badge                  │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  2. ✓ GETTING STARTED (auto-hides when done) [TIER 1] │
│     5-step setup checklist                              │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  3. 🌟 TODAY'S BRIEFING                  [TIER 2 grace]│
│     With API:   AI-personalised + voice                 │
│     Without:    Rotating tip from today's lesson        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  4. 📖 TODAY'S LESSON                         [TIER 1] │
│     1 of 50 · "Read 5 min · Listen 3 min"               │
│     [Open premium HTML modal]                           │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  5. 🩺 TRACK YOUR BODY                        [TIER 1] │
│     • Biological Clock (Organs/Vedic/Modern) — swipe    │
│     • Today's Snapshot (Calories/Water/Sleep/Fast/Sym)  │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  6. 🌿 HEAL PROTOCOL                          [TIER 1] │
│     Day X of 90 · Today's protocol action               │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  7. ⚡ QUICK ACTIONS GRID                              │
│     ┌─────────┬─────────┬─────────┐                   │
│     │ 📝 Log  │ ⚖️ Weight│ 💧 Water│ ← TIER 1         │
│     │ meal    │         │         │                   │
│     ├─────────┼─────────┼─────────┤                   │
│     │ 🩸 BG   │ 🧘 Sym  │ 💤 Sleep│ ← TIER 1         │
│     ├─────────┼─────────┼─────────┤                   │
│     │ 📸 Photo│ 🎙️ Voice│ 🤖 Coach│ ← TIER 2 (graceful)│
│     │ meal*   │ note*   │ chat*   │                   │
│     └─────────┴─────────┴─────────┘                   │
│     * = enhanced with API · works manually without      │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  8. 🍽️ NUTRITION HUB                          [Mixed] │
│     • Today's Meal Hero card                            │
│     • Chips: [Diet Plan] [Recipes] [Grocery List]      │
│     • "Generate AI plan" → Tier 3 (locked badge if no key)│
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  9. 🎯 5 PILLARS OF HEALING (collapsible)    [TIER 1] │
│     Educational cards: Sleep / Stress / Movement /     │
│     Nutrition / Connection                              │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ 10. 🏆 PROGRESS PREVIEW                       [TIER 1] │
│     Mini chart: last 7 days · "View full →" link        │
└─────────────────────────────────────────────────────────┘

╔═════════════════════════════════════════════════════════╗
║  Floating ChatFAB (bottom-right) — AI Coach           ║
║  [TIER 2: opens chat with graceful no-API messaging]   ║
╚═════════════════════════════════════════════════════════╝

╔═════════════════════════════════════════════════════════╗
║  Bottom Tab Bar (5 main tabs)                          ║
║  Home · Track · Log · Plan · Me                        ║
╚═════════════════════════════════════════════════════════╝
```

---

## 4. API Key Strategy — Three Modes

### Mode A · **NO_API_MODE** (Default, no setup)
- App is fully usable for lesson reading, manual logging, tracking
- Tier 2 features show local fallbacks gracefully
- Tier 3 features show subtle "AI features available — add Gemini API key in Settings" hint
- **Goal:** Demo, beta, friends/family, screenshots all work without keys

### Mode B · **FREE_TIER_API** (User adds Gemini free-tier key)
- All Tier 2 features fully unlocked
- Tier 3 features fully unlocked but rate-limited by Google's free tier
- No backend → key lives in browser localStorage (or env var)
- **Goal:** Power users / beta testers get full experience

### Mode C · **PRODUCTION_API** (Future · when Sir is ready)
- Backend proxies all Gemini calls (key never in browser)
- User auth → backend → Gemini
- Rate limits per subscription tier
- **Goal:** Production launch — but this is Phase 2+ (after app-complete)

### Key Storage in Mode A/B (no backend)
```typescript
// services/geminiService.ts already reads:
const apiKey = process.env.API_KEY  // build-time .env
             || localStorage.getItem('zoro_user_gemini_key');  // user-provided
```

Add a **Settings → API Key** screen that lets users paste their own Gemini key. This way:
- App is "complete" without any Sir-provided key
- Power users add their own key for full AI experience
- Sir doesn't pay any API costs until production launch

---

## 5. Concrete Implementation Plan

### Phase 1A · Local-First Audit (1-2 days)
- Walk through every Dashboard section
- Verify Tier 1 features work with empty localStorage
- Add "no-data empty states" with sample data hints
- Test offline mode (disable network) — should still work

### Phase 1B · Graceful Degradation (2-3 days)
- Add `useApiAvailable()` hook that checks for API key
- Update Morning Briefing → static tip fallback
- Update AI Coach → FAQ/rule-based fallback
- Update Photo Meal → manual text fallback with hint
- All Tier 2 components: render full version OR fallback based on hook

### Phase 1C · "Setup API" UI Layer (1 day)
- Add Settings → "Enhance with AI" page
- Field for user to paste Gemini API key (with link to Google AI Studio)
- "Test connection" button
- Save to localStorage securely (encrypted if possible)
- Show "AI features active" indicator in app header when key is present

### Phase 1D · Tier 3 Locked Badge (1 day)
- All Tier 3 features render with subtle 🔒 badge if no key
- Click → opens "Add API Key" modal (not nag, just info)
- Clear value prop: "Add your free Gemini API key to unlock AI diet plans, AI Coach, photo logging, and more"

---

## 6. Quick Win Recommendations

### Immediate (Sir can decide now)

1. **Reorganize Homepage** — current Dashboard has the right sections but order should follow: Greeting → Briefing → Today's Lesson → Snapshot Grid → Heal Protocol → Quick Actions → Pillars (currently scattered)

2. **Add "Settings → API Key" page** — empowers users to bring their own Gemini key. This is the **single biggest unlock** because it makes Tier 2/3 features available without Sir paying anything.

3. **Add Tier badges throughout app** — small 🟢 (Local) · 🟡 (Enhanced) · 🔒 (AI Required) tags so users understand the model.

4. **Remove or merge stub components** — Per blueprint:
   - ❌ Remove: `Assistant`, `FitnessVideos`, `Insights`, `VoiceSetupModal`, `CreateShort`, `ShortVideoPlayer`, `Flashboard`
   - 🔵 Defer: `Community*` (Phase 2)

5. **Sample Data Seeding** — Add a "Try with sample data" option in onboarding so empty-state app feels alive

### Defer to later

- Backend / OTP / Payments / FCM — per Sir's directive ✅
- Real-time community features — Phase 2
- Native mobile app — Phase 3

---

## 7. Strategic Summary

> **Sir, the app is closer to "complete" than it looks. 92 components exist; the gap is mostly UX wiring and graceful API-fallback handling, not missing features.**

**Critical insight**: Currently `process.env.API_KEY` is the only Gemini key source. If user doesn't set it, most AI features just break silently. Adding **a) graceful fallbacks** + **b) user-provides-own-key Settings page** = app becomes fully complete-feeling for any user, with or without Sir's API key.

**Next concrete step**: Want me to:
- **(A)** Build the **Settings → API Key** page (user can paste their own Gemini key)
- **(B)** Build the **Tier-1 fallbacks** for Morning Briefing + AI Coach (graceful no-API mode)
- **(C)** Reorganize **Dashboard order** per the proposed layout above
- **(D)** Continue with Tab cleanup (14→9) from original Stage 1 plan

---

*From Dr. Srinivas Patel Punyala's clinical practice → Zoro NutriDiet · Heal From The Root*
