# Zoro NutriDiet — Complete App Audit Checklist
**Dr. Srinivas Patel Punyala | Heal From The Root**
Last updated: 2026-06-07

## Legend
- ✅ = Complete / Done
- ⚠️ = Partial (2L = en+hi only, needs te+kn)
- ❌ = Not done / English only (0L)
- 🎨 = Design/Color audit done this session
- 🔒 = Clinical/Safety critical

**Language codes:** EN = English · HI = Hindi · TE = Telugu · KN = Kannada

---

## 📊 SUMMARY COUNTS

| Category | Total | 4L ✅ | 2L ⚠️ | 0L ❌ |
|---|---|---|---|---|
| App Entry Flow | 8 | 5 | 0 | 3 |
| Main Windows | 6 | 6 | 0 | 0 |
| Dashboard Widgets | 8 | 7 | 0 | 1 |
| Meal Logger | 9 | 1 | 3 | 5 |
| Diet Plan | 5 | 2 | 2 | 1 |
| Track Tab Features | 14 | 2 | 10 | 2 |
| Features Hub | 18 | 3 | 7 | 8 |
| Medical / Clinical | 12 | 7 | 2 | 3 |
| Profile / Settings | 12 | 5 | 1 | 6 |
| Mini Modals | 10 | 3 | 2 | 5 |
| **TOTAL** | **102** | **41** | **27** | **34** |

---

## 🚪 APP ENTRY FLOW

| # | Component | Feature | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `LandingPage.tsx` | Landing / Marketing page | ✅ | ❌ | ❌ | ❌ | ✅ |
| 2 | `LandingQuiz.tsx` | Pre-onboarding quiz (7 questions) | ✅ | ✅ | ✅ | ✅ | — |
| 3 | `LanguagePicker.tsx` | Language selection screen | ✅ | ✅ | ✅ | ✅ | — |
| 4 | `OnboardingFlow.tsx` | Full onboarding (profile, goals, conditions) | ✅ | ❌ | ❌ | ❌ | ✅ |
| 5 | `MedicalConditionsStep.tsx` | Medical conditions selection in onboarding | ✅ | ✅ | ✅ | ✅ | — |
| 6 | `ProtocolConsentScreen.tsx` | Clinical protocol consent screen | ✅ | ✅ | ✅ | ✅ | ✅ |
| 7 | `CommitmentContract.tsx` | 90-day commitment contract | ✅ | ✅ | ✅ | ✅ | — |
| 8 | `BrandedSplash.tsx` | Splash / loading screen | ✅ | ❌ | ❌ | ❌ | ✅ |

---

## 🏠 MAIN WINDOWS (Primary Navigation Tabs)

| # | Component | Screen | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `Dashboard.tsx` | Home tab — full dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | `LessonsArchive.tsx` | Learn tab — lesson library | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | `MealLoggerHub.tsx` | Log tab — meal logging hub | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | `FeaturesHub.tsx` | Track tab — all features hub | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 5 | `ProfileModal.tsx` | Me tab — profile & settings | ✅ | ✅ | ✅ | ✅ | ✅ |
| 6 | `LandingPage.tsx` | Public landing (pre-login) | ✅ | ❌ | ❌ | ❌ | ✅ |

---

## 🏠 DASHBOARD WIDGETS (Home Screen Cards)

| # | Component | Widget | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `dashboard/TodaysMealHero.tsx` | Today's next meal hero card | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | `dashboard/JourneyHero.tsx` | 90-day protocol journey progress | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | `dashboard/TodaysAction.tsx` | Right Now action card (sleep/hydrate/etc) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | `dashboard/BiologicalClockHero.tsx` | Biological clock slider card | ✅ | ✅ | ✅ | ✅ | ✅ |
| 5 | `dashboard/GettingStarted.tsx` | Getting Started guide (new user) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 6 | `DailyLessonCard.tsx` | Today's lesson preview card | ✅ | ✅ | ✅ | ✅ | — |
| 7 | `WellbeingCheckIn.tsx` | Daily wellbeing check-in (Good/Okay/Worse) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 8 | `TinyWinCelebration.tsx` | Tiny win celebration popup | ✅ | ❌ | ❌ | ❌ | ✅ |

---

## 🍽️ MEAL LOGGER FEATURES

| # | Component | Feature | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `ChipMealLogger.tsx` | Quick chip-based meal logging | ✅ | ✅ | ✅ | ✅ | — |
| 2 | `VoiceMealLogger.tsx` | Voice / AI meal logging | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 3 | `QuickAddModal.tsx` | Quick add food modal | ✅ | ❌ | ❌ | ❌ | — |
| 4 | `QuickAddFavoritesSheet.tsx` | Add from favorites sheet | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 5 | `BarcodeScanner.tsx` | Barcode scanner (OpenFoodFacts) | ✅ | ❌ | ❌ | ❌ | ✅ |
| 6 | `SwapBottomSheet.tsx` | Food swap suggestions sheet | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 7 | `MacroDistributionSelector.tsx` | Macro % distribution selector | ✅ | ❌ | ❌ | ❌ | ✅ |
| 8 | `DailyLog.tsx` | Full daily meal log view | ✅ | ❌ | ❌ | ❌ | — |
| 9 | `LiquidsBrowser.tsx` | Liquids / drinks browser | ✅ | ❌ | ❌ | ❌ | — |

---

## 🥗 DIET PLAN FEATURES

| # | Component | Feature | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `UserInputForm.tsx` | Diet plan generation form | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | `DietPlanDisplay.tsx` | Generated diet plan display | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | `SavedPlans.tsx` | Saved diet plans library | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 4 | `TodaysDietPreview.tsx` | Today's diet preview | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 5 | `TodaysNutritionSheet.tsx` | Today's nutrition bottom sheet | ✅ | ✅ | ⚠️ | ⚠️ | — |

---

## 📈 TRACK TAB — HEALTH TRACKING

| # | Component | Feature | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `WaterTracker.tsx` | Water & minerals tracking | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | `SleepTracker.tsx` | Sleep quality tracker | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 3 | `SymptomTracker.tsx` | Daily symptom tracker (1–5 scale) | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 4 | `HealthMonitor.tsx` | Health vitals monitor | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 5 | `BodyMeasurementsTracker.tsx` | Body measurements tracker | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 6 | `ExerciseLogger.tsx` | Exercise & workout logger | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 7 | `FastingTracker.tsx` | Intermittent fasting tracker | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 8 | `StepHabitTracker.tsx` | Step count & habit tracker | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 9 | `MoodCalendar.tsx` | Monthly mood calendar | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 10 | `Journal.tsx` | Personal health journal | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 11 | `WeeklyChart.tsx` | Weekly progress charts | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 12 | `WeeklyReport.tsx` | Weekly health report | ✅ | ❌ | ❌ | ❌ | — |
| 13 | `BiologicalClock.tsx` | Full biological clock (organ timings) | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 14 | `CravingsLogger.tsx` | Cravings & slip logger | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |

---

## 🌿 FEATURES HUB — TOOLS & EDUCATION

| # | Component | Feature | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `Reminders.tsx` | Smart reminders & nudges | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 2 | `GroceryList.tsx` | Smart grocery list | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 3 | `ShoppingList.tsx` | Protocol shopping list | ✅ | ❌ | ❌ | ❌ | ✅ |
| 4 | `Recipes.tsx` | Recipe browser & favorites | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 5 | `RecipeBrowser.tsx` | Recipe search browser | ✅ | ❌ | ❌ | ❌ | — |
| 6 | `PlateBuilder.tsx` | Visual plate builder | ✅ | ❌ | ❌ | ❌ | ✅ |
| 7 | `FavoritesScreen.tsx` | Saved favorite foods | ✅ | ✅ | ✅ | ✅ | ✅ |
| 8 | `EditFavoritesScreen.tsx` | Edit favorites list | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 9 | `Challenges.tsx` | 7-day health challenges | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 10 | `Achievements.tsx` | Badges & achievements | ✅ | ❌ | ❌ | ❌ | — |
| 11 | `ProgressPhotos.tsx` | Before/After progress photos | ✅ | ❌ | ❌ | ❌ | ✅ |
| 12 | `ReversalProtocol.tsx` | Disease reversal protocol guide | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 13 | `CleanseEducation.tsx` | Cleanse education module | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 14 | `BodyFactoryEducation.tsx` | Body factory education | ✅ | ❌ | ❌ | ❌ | ✅ |
| 15 | `CitationLibrary.tsx` | Peer-reviewed citations library | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 16 | `SupplementAdvisor.tsx` | Supplement advisor (food-first) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 17 | `WorkoutLibrary.tsx` | Workout video library | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 18 | `FamilyMode.tsx` | Family mode (multiple profiles) | ✅ | ✅ | ⚠️ | ⚠️ | — |

---

## 🏥 MEDICAL / CLINICAL FEATURES (🔒 Safety Critical)

| # | Component | Feature | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `HypoglycemiaAlert.tsx` | 🔒 Hypoglycemia ER alert | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | `HyperglycemiaERAlert.tsx` | 🔒 Hyperglycemia ER alert | ✅ | ✅ | ✅ | ✅ | — |
| 3 | `HyperkalemiaERAlert.tsx` | 🔒 Hyperkalemia ER alert | ✅ | ✅ | ✅ | ✅ | — |
| 4 | `HypertensiveERAlert.tsx` | 🔒 Hypertensive crisis ER alert | ✅ | ✅ | ✅ | ✅ | — |
| 5 | `BaselineTestRequisition.tsx` | Baseline blood test guidance | ✅ | ✅ | ✅ | ✅ | ✅ |
| 6 | `LabReportIntake.tsx` | Lab report entry & interpretation | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 7 | `MedicalReceipts.tsx` | Medical receipts & records | ✅ | ❌ | ❌ | ❌ | ✅ |
| 8 | `DoctorReport.tsx` | Printable doctor report | ✅ | ❌ | ❌ | ❌ | ✅ |
| 9 | `PrescriptionGenerator.tsx` | Diet prescription generator | ✅ | ❌ | ❌ | ❌ | — |
| 10 | `ReportsAndRecords.tsx` | All reports & records hub | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 11 | `PatientNotesLog.tsx` | Patient clinical notes log | ✅ | ❌ | ❌ | ❌ | — |
| 12 | `PatientProfileEditor.tsx` | Patient profile editor (coach) | ✅ | ❌ | ❌ | ❌ | — |

---

## 👤 PROFILE / SETTINGS (Me Tab)

| # | Component | Feature | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `ProfileModal.tsx` | Full profile & settings modal | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | `Subscription.tsx` | Subscription & upgrade screen | ✅ | ✅ | ⚠️ | ⚠️ | ✅ |
| 3 | `ExportBackup.tsx` | Export & backup data | ✅ | ❌ | ❌ | ❌ | — |
| 4 | `BookDownloadQR.tsx` | Dr. Patel's book download QR | ✅ | ❌ | ❌ | ❌ | — |
| 5 | `PrivacyScreen.tsx` | Privacy & data consent screen | ✅ | ✅ | ✅ | ✅ | — |
| 6 | `ShareProfileButton.tsx` | Share profile / referral | ✅ | ✅ | ✅ | ✅ | — |
| 7 | `AppointmentCalendar.tsx` | Appointment booking calendar | ✅ | ❌ | ❌ | ❌ | — |
| 8 | `CoachDashboard.tsx` | Coach / practitioner dashboard | ✅ | ❌ | ❌ | ❌ | — |
| 9 | `NotificationsPanel.tsx` | Notifications panel | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 10 | `LocalFAQSearch.tsx` | Local FAQ search | ✅ | ❌ | ❌ | ❌ | — |
| 11 | `QuickStart.tsx` | Quick start guide | ✅ | ❌ | ❌ | ❌ | ✅ |
| 12 | `MultiPatientProfiles.tsx` | Multi-patient profiles (coach) | ✅ | ❌ | ❌ | ❌ | ✅ |

---

## 🪟 MINI WINDOWS (Modals, Sheets, Overlays)

| # | Component | Window | EN | HI | TE | KN | 🎨 |
|---|---|---|---|---|---|---|---|
| 1 | `LessonModal.tsx` | Lesson content modal (iframe) | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | `TopicModal.tsx` | Topic detail modal | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | `PillarInfoModal.tsx` | Pillar information modal | ✅ | ✅ | ✅ | ✅ | — |
| 4 | `ProtocolCalendar.tsx` | 90-day protocol calendar modal | ✅ | ✅ | ✅ | ✅ | — |
| 5 | `SlipRecoveryModal.tsx` | Slip & recovery modal | ✅ | ✅ | ⚠️ | ⚠️ | — |
| 6 | `ReportConfirmationModal.tsx` | Report confirmation modal | ✅ | ❌ | ❌ | ❌ | — |
| 7 | `GuardBlockOverlay.tsx` | Feature guard / paywall overlay | ✅ | ❌ | ❌ | ❌ | ✅ |
| 8 | `CaringModeDietHold.tsx` | Medical hold / caring mode overlay | ✅ | ❌ | ❌ | ❌ | — |
| 9 | `SleepReminderBanner.tsx` | Sleep reminder banner | ✅ | ❌ | ❌ | ❌ | — |
| 10 | `BeforeAfterCard.tsx` | Before/After transformation card | ✅ | ❌ | ❌ | ❌ | ✅ |
| 11 | `RecipeDetailModal.tsx` | Recipe detail modal | ✅ | ✅ | ✅ | ✅ | — |
| 12 | `FirstWeekGuide.tsx` | First week guide overlay | ✅ | ✅ | ✅ | ✅ | — |

---

## 🔧 SYSTEM / NAVIGATION (No language needed)

| # | Component | Purpose |
|---|---|---|
| 1 | `Header.tsx` | App top header (logo, call, bell) |
| 2 | `BottomTabBar.tsx` | Bottom navigation tabs |
| 3 | `SubTabNav.tsx` | Sub-tab navigation |
| 4 | `ChatFab.tsx` | Floating chat button |
| 5 | `QuickActionsFab.tsx` | Quick actions FAB |
| 6 | `AriaLiveRegion.tsx` | Accessibility announcer |
| 7 | `ErrorBoundary.tsx` | Error boundary wrapper |
| 8 | `EvidencePill.tsx` | Evidence citation pill |
| 9 | `LoadingSpinner.tsx` | Loading spinner |
| 10 | `OrganIcons.tsx` | Organ icon set |
| 11 | `TrendChart.tsx` | Reusable trend chart |
| 12 | `AppContext.tsx` | Global app context |

---

## 🌐 LANGUAGE COMPLETION PRIORITY

### Must Fix (High Traffic / Patient Safety)
| Priority | Component | Fix Needed |
|---|---|---|
| 🔴 P1 | `OnboardingFlow.tsx` | Add HI + TE + KN (all onboarding text) |
| 🔴 P1 | `WaterTracker.tsx` | Add HI + TE + KN |
| 🔴 P1 | `WellbeingCheckIn.tsx` | Add HI + TE + KN |
| 🔴 P1 | `DietPlanDisplay.tsx` | Add HI + TE + KN |
| 🔴 P1 | `UserInputForm.tsx` | Add HI + TE + KN |
| 🔴 P1 | `TodaysMealHero.tsx` | Add TE + KN |
| 🟡 P2 | `MealLoggerHub.tsx` | Add TE + KN |
| 🟡 P2 | `SleepTracker.tsx` | Add TE + KN |
| 🟡 P2 | `HealthMonitor.tsx` | Add TE + KN |
| 🟡 P2 | `SymptomTracker.tsx` | Add TE + KN |
| 🟡 P2 | `Journal.tsx` | Add TE + KN |
| 🟡 P2 | `Reminders.tsx` | Add TE + KN |
| 🟡 P2 | `Challenges.tsx` | Add TE + KN |
| 🟡 P2 | `ReversalProtocol.tsx` | Add TE + KN |
| 🟡 P2 | `SavedPlans.tsx` | Add TE + KN |
| 🟡 P2 | `Subscription.tsx` | Add TE + KN |
| 🔵 P3 | `LandingPage.tsx` | Add HI + TE + KN |
| 🔵 P3 | `DoctorReport.tsx` | Add HI + TE + KN |
| 🔵 P3 | `ShoppingList.tsx` | Add HI + TE + KN |
| 🔵 P3 | `Achievements.tsx` | Add HI + TE + KN |
| 🔵 P3 | `ProgressPhotos.tsx` | Add HI + TE + KN |

---

## 🎨 DESIGN / COLOR AUDIT STATUS

### Completed This Session (2026-06-07)
- ✅ All `bg-[#X]0` transparent bugs — ZERO remaining
- ✅ `via-amber-700` → `via-[#C9963A]` — 13 files
- ✅ `text-amber-500` → `text-[#C9963A]` — 9 files
- ✅ `amber-600` buttons → `bg-[#C9963A]` — 5 files
- ✅ `via-red-600/700` title gradients → Tier-1 — 7 files
- ✅ Decorative red/orange blur balls → Tier-1 — 14+ files
- ✅ `bg-white` → cream (non-clinical) — 6 files
- ✅ Light-mode slate-* → Tier-1 — 4 files
- ✅ Green-* → Tier-1 — 4 files
- ✅ `text-[#1A1A1A]` → `text-[#1A3D28]` — 12 files (57 instances)
- ✅ Encoding corruption fixed — 43 files
- ✅ emerald-* → Tier-1 — ProtocolConsentScreen

### Tier-1 Color Tokens (Locked)
```
--forest:      #2D5A3D  (primary green)
--forest-dark: #1A3D28  (headings, body text)
--forest-light:#3D7A52  (accent green)
--forest-pale: #E8F2EB  (green tint bg)
--gold:        #C9963A  (warm accent)
--gold-pale:   #FDF3DC  (gold tint bg)
--cream:       #F7F3EC  (base background)
--cream-dark:  #EDE7D9  (card borders, dividers)
```

---

*Updated: 2026-06-07 | Session: Color Audit Complete, Language Audit In Progress*
