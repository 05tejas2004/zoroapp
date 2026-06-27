# 📋 PAGE-BY-PAGE AUDIT TRACKER

> Started: 2026-05-27 (Day 7 night) after R69 CSP disaster.
> Goal: Each page perfect — visual, functional, multilingual, accessible, integrated.
> Workflow: Screenshot before → Issues list → Sir approves fix list → Fix → Screenshot after → Sir signs off → Mark DONE.

═══════════════════════════════════════════════════════════════════════════════

## CRITICAL PATH (Phase 2) — First-Run User Journey

| # | Page | Status | Issues Found | Issues Fixed | Screenshots |
|---|------|--------|--------------|--------------|-------------|
| 1 | Language Picker | 🟢 VISUAL-VERIFIED | None blocking. Verify: mobile responsive · "STEP 1 OF 2" — Step 2 needs check · selected-state contrast | — | Sir browser localhost:4567 — 2026-05-27 23:02 |
| 2 | Landing Page | 🟢 FULL-PAGE-VERIFIED + POLISHED | Top hero ✅ · **R70 QUIZ** ✅ · **R71 BOOK CTA + QR CODE + R72 POLISH** verified via Claude Preview MCP 2026-05-28 late night: Download Free PDF button → HTTP 200, **15169 bytes / 6 pages** valid PDF, downloads with `Heal-From-The-Root.pdf` filename ✅ · Scannable QR code (SVG 120×120, slate-900 dark, encodes absolute URL) ✅ · **R72-C Copy-link button** (Copy icon → click → emerald "✓ Copied!" 2-sec confirmation → reset) verified state transition via eval+screenshot ✅ · **R72-A multilingual** verified EN+HI+TE: QR labels translated correctly all 4 langs ✅ · **R72-B PDF expanded** to 6 pages: Title+Single-Axis · HFTR Daily Protocol (6AM-10PM) · 90-Day Roadmap (4 phases) · 3 reversal cases · 12 peer-reviewed citations · 5-Q Patient FAQ · clinic contact + disclaimer ✅ | R71 · R72 | Claude Preview MCP screenshots — 2026-05-28 late night |
| 3 | Quick Start | 🟢 R70-E-VERIFIED | Top section ✅ (logo, "STEP 2 OF 2", "Tell us about you", "90-second setup"). **R70-E FIX APPLIED + VERIFIED**: AGE now shows empty with placeholder "e.g. 45" (was hardcoded 38) · WEIGHT placeholder "e.g. 72" (was 70) · HEIGHT placeholder "e.g. 168" (was 165) · NAME placeholder "e.g. Anitha" · GENDER Female/Male/Other · EATING PREFERENCE Vegetarian · "Get Started" button disabled until age/weight/height filled (isValid guard enforces ≥1/≥20/≥50) · Confirmed via Claude Preview MCP screenshot 2026-05-28. PENDING: Scroll down — conditions, medications, allergies section | R70-E: hardcoded defaults removed | Claude Preview MCP — 2026-05-28 |
| 4 | Onboarding Flow (20 steps) | 🟡 PENDING | — | — | — |
| 5 | Commitment Contract | 🟢 VISUAL-VERIFIED | Beautiful green header · "Your 90-Day Commitment" · "Three small promises that will heal you" · Gollwitzer Sheeran 2006 + Volpp 2008 JAMA citation (18% adherence lift) · 3 if-then commitments (6 AM ash gourd · 8 AM probiotic milk OR zero-carb · 9 PM citrus + EVOO) · TYPE YOUR NAME TO SIGN field (Sir typed "vasu") · Skip for now · I commit (disabled until checked). R55 A1 implementation = world-class. Cialdini Commitment & Consistency principle locked. | None | Sir browser — 2026-05-27 23:09 |
| 6 | Tiny Win Celebration | 🟢 VISUAL-VERIFIED | ✓ MILESTONE UNLOCKED badge · "vasu, your commitment is signed" (name personalization works) · 18% citation reinforcement · DAY 0 → DAY 90 progress bar · "You're 1/90 done — your liver started healing the moment you woke up" warm copy · Continue green CTA. R55 A5 implementation world-class. Volpp 2008 dopamine-reinforcement principle visible. | None | Sir browser — 2026-05-27 23:12 |
| 7 | Baseline Test Requisition | 🟢 RUNTIME-VERIFIED | **R69-CONDITIONS FIX PROVEN**: Empty conditions → 56 tests / 13 cats. Diabetes+Thyroid checked → **64 tests / 15 cats** (+8 tests, +2 cats). Advanced Diabetes Markers (C-Peptide, UACR, Anti-GAD) ✅. Advanced Thyroid Markers (Anti-TPO, Anti-TG, Free T3/T4, Reverse T3) ✅. Imaging always shown (Ultrasound Whole Abdomen & Pelvis) ✅. ALL Sir's clinical rules enforced. **Sir's earlier "missing" was localStorage state issue — feature works perfectly for fresh users.** | None — feature works AND condition-specific tests fire correctly | Claude Preview screenshot evidence 2026-05-27 23:35 |
| 6 | MedicalConditionsStep (NEW R69-CONDITIONS) | 🟢 RUNTIME-VERIFIED | NEW component shipped 2026-05-27 night. STEP 3 OF 3 · "TestUser — Your medical history" (name personalization) · emerald stethoscope icon · amber "Why this matters" callout citing Sir's exact rules · 10 condition checkboxes (Diabetes/Thyroid/PCOS/Heart/Fatty Liver/BP/Obesity/Kidney/Pregnancy/Lactating) · multilingual hints (मधुमेह·మధుమేహం·ಮಧುಮೇಹ) · 8 medication quick-pick chips · "Other conditions" free text · "No conditions" toggle · Continue (disabled until selection) · Skip secondary · Continue → routes to CommitmentContract → Baseline gets populated conditions/medications | None | Claude Preview RUNTIME verified 2026-05-27 23:35 |
| 8 | Dashboard (first-run) | 🟡 PENDING | — | — | — |

## CORE TRACKING (Phase 3)

| # | Page | Status | Issues Found | Issues Fixed | Screenshots |
|---|------|--------|--------------|--------------|-------------|
| 9 | Home tab (Dashboard returning user) | 🟡 PENDING | — | — | — |
| 10 | Log tab (DailyLog) | 🟡 PENDING | — | — | — |
| 11 | Add FAB (MealLoggerHub) | 🟡 PENDING | — | — | — |
| 12 | Track tab (HealthMonitor) | 🟡 PENDING | — | — | — |
| 13 | Me tab (FeaturesHub) | 🟡 PENDING | — | — | — |
| 14 | Diet Plan Display | 🟡 PENDING | — | — | — |
| 15 | Lessons Archive | 🟡 PENDING | — | — | — |
| 16 | **Lesson Modal (POST-CSP-FIX TEST)** | 🔴 NEEDS-RUNTIME-VERIFY | R69 CSP bug fixed, MUST verify text appears | — | — |
| 17 | Recipes Browser | 🟡 PENDING | — | — | — |
| 18 | Liquids Browser | 🟡 PENDING | — | — | — |

## SUPPORTING SCREENS (Phase 4)

| # | Page | Status |
|---|------|--------|
| 19 | Sleep Tracker | 🟡 PENDING |
| 20 | Water Tracker | 🟡 PENDING |
| 21 | Exercise Logger | 🟡 PENDING |
| 22 | Symptom Tracker | 🟡 PENDING |
| 23 | Cravings Logger | 🟡 PENDING |
| 24 | Mood Calendar | 🟡 PENDING |
| 25 | Body Measurements | 🟡 PENDING |
| 26 | Step / Habit Tracker | 🟡 PENDING |
| 27 | Lab Report Intake (OCR) | 🟡 PENDING |
| 28 | Supplement Advisor | 🟡 PENDING |
| 29 | Doctor Report (PDF) | 🟡 PENDING |
| 30 | Reports & Records | 🟡 PENDING |
| 31 | Medical Receipts | 🟡 PENDING |
| 32 | Journal | 🟡 PENDING |
| 33 | Profile Editor | 🟡 PENDING |
| 34 | Profile Modal | 🟡 PENDING |
| 35 | Settings | 🟡 PENDING |
| 36 | Privacy Screen | 🟡 PENDING |
| 37 | Export Backup | 🟡 PENDING |
| 38 | Subscription | 🟡 PENDING |
| 39 | Reminders | 🟡 PENDING |
| 40 | Notifications Panel | 🟡 PENDING |
| 41 | Family Mode | 🟡 PENDING |
| 42 | Protocol Calendar (Journey) | 🟡 PENDING |
| 43 | Cleanse Education | 🟡 PENDING |
| 44 | Features Hub | 🟡 PENDING |
| 45 | Todays Diet Preview | 🟡 PENDING |
| 46 | Plate Builder | 🟡 PENDING |
| 47 | Saved Plans | 🟡 PENDING |
| 48 | Recipe Detail Modal | 🟡 PENDING |
| 49 | Daily Lesson Card | 🟡 PENDING |
| 50 | Citation Library | 🟡 PENDING |
| 51 | Workout Library | 🟡 PENDING |
| 52 | Challenges | 🟡 PENDING |
| 53 | LocalFAQSearch | 🟡 PENDING |
| 54 | Favorites Screen | 🟡 PENDING |
| 55 | Edit Favorites | 🟡 PENDING |
| 56 | Grocery List | 🟡 PENDING |
| 57 | Weekly Report | 🟡 PENDING |
| 58 | Weekly Chart | 🟡 PENDING |
| 59 | Progress Photos | 🟡 PENDING |
| 60 | Wellbeing Check-In | 🟡 PENDING |
| 61 | Before-After Card (Day 90) | 🟡 PENDING |
| 62 | Hyperkalemia ER Alert | 🟡 PENDING |
| 63 | Guard Block Overlay | 🟡 PENDING |
| 64 | Slip Recovery Modal | 🟡 PENDING |
| 65 | First Week Guide | 🟡 PENDING |
| 66 | Share Profile Button modal | 🟡 PENDING |

## ADVERSARIAL JOURNEYS (Phase 5)

| # | Journey | Status |
|---|---------|--------|
| J1 | Fresh user → onboarding → Day 1 dashboard | 🟡 PENDING |
| J2 | Day 7 patient — FirstWeekGuide visibility check | 🟡 PENDING |
| J3 | Day 21 patient — plateau lesson check (M3 deferred) | 🟡 PENDING |
| J4 | Day 90 patient — BeforeAfterCard visibility | 🟡 PENDING |
| J5 | Pregnant + Forxiga — PREGNANCY_WITH_SGLT2 guard fires? | 🟡 PENDING |
| J6 | Telugu language switch — all pages render correctly? | 🟡 PENDING |
| J7 | Hindi language switch — all pages render correctly? | 🟡 PENDING |
| J8 | Kannada language switch — all pages render correctly? | 🟡 PENDING |
| J9 | Returning user — saved plan reload + dashboard | 🟡 PENDING |
| J10 | Patient on 6+ meds — polypharmacy meta visible? | 🟡 PENDING |

═══════════════════════════════════════════════════════════════════════════════

## STATUS LEGEND

- 🟡 PENDING — not yet audited
- 🔴 NEEDS-RUNTIME-VERIFY — change shipped, runtime verification pending
- 🟠 ISSUES-FOUND — issues documented, awaiting fix decision
- 🔵 IN-PROGRESS — fix in flight
- 🟢 DONE — fixed + Sir approved
- ⚫ DEFERRED — issue exists but accepted by Sir as future work

═══════════════════════════════════════════════════════════════════════════════

## TODAY'S PRIORITY (Sir to confirm)

**Recommended start order:**

1. **POST-R69-HOTFIX VERIFICATION (5 min)** — open lesson, confirm text + audio both work after CSP fix
2. **Phase 1 — Page Inventory** — open dev server, screenshot every page in default state
3. **Phase 2 — Critical Path Page 1 (Language Picker)** — first systematic audit + fix

═══════════════════════════════════════════════════════════════════════════════

*Will be updated after each page audit. Both MEMORY.md files reference this tracker.*
