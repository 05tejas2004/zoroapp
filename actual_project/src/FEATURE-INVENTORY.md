# 📋 Zoro NutriDiet — Complete Feature Inventory

**Generated**: 2026-05-21
**Purpose**: Testing checklist + improvement audit
**App Version**: Light v1 (zero API)

---

## 🧭 Navigation Layout

```
┌────────────────────────────────────────────────────────┐
│  HEADER: Avatar(open Profile) · Brand · Bell(notif)    │
├────────────────────────────────────────────────────────┤
│  CONTENT AREA (varies per active tab)                  │
│                                                        │
│  Home Tab → Dashboard with sections + chip strip       │
│  Track Tab → Sub-nav: Vitals/Symptoms/Cravings         │
│  Log (+) → Quick Add or MealLoggerHub                  │
│  Me Tab → Sub-nav: All Features/Journey/Lessons/Recs   │
│                                                        │
├────────────────────────────────────────────────────────┤
│  FLOATING:  ChatFab (right) · QuickActionsFab (right)  │
├────────────────────────────────────────────────────────┤
│  BOTTOM NAV: Home · Log · [+Add] · Track · Me          │
└────────────────────────────────────────────────────────┘
```

---

## 1️⃣ Home Screen (Dashboard) — Direct Tiles

User lands here after onboarding. Stacked vertically:

| # | Section | Component | Local? | Status |
|---|---|---|---|---|
| 1 | Greeting card (Name + Streak) | `Dashboard.tsx` | ✅ | 🟢 Should work |
| 2 | Getting Started checklist (6 setup steps) | `GettingStarted.tsx` | ✅ | 🟢 Should work |
| 3 | Body Clock slider (Organs / Vedic / Modern) | `BiologicalClockHero.tsx` × 3 | ✅ | 🟢 Should work |
| 4 | Today's Snapshot tiles — swipe carousel | `Dashboard.tsx` inline | ✅ | 🟢 Should work |
| 4a | • 🔥 Calories tile (tap → nutrition sheet) | inline | ✅ | 🟢 |
| 4b | • 💧 Water tile (tap → water sheet · + button) | inline | ✅ | 🟢 |
| 4c | • 🌙 Sleep tile (tap → sleep sheet) | inline | ✅ | 🟢 |
| 4d | • ⏱️ Fasting tile (tap → fasting sheet) | inline | ✅ | 🟢 |
| 4e | • ✨ Symptoms tile (tap → symptoms tab) | inline | ✅ | 🟢 |
| 5 | Heal Protocol — JourneyHero (Day X of 90) | `JourneyHero.tsx` | ✅ | 🟢 Should work |
| 6 | Today's Action (time-aware) | `TodaysAction.tsx` | ✅ | 🟢 Should work |
| 7 | Today's Lesson Card | `DailyLessonCard.tsx` | ✅ | 🟢 Lesson + MP3 audio + Read mark |
| 8 | Today's Meal Hero (next meal preview) | `TodaysMealHero.tsx` | ✅ | 🟢 Should work |
| 9 | Nutrition chip strip (horizontal scroll) | `NutritionChip` × 10 | ✅ | 🟢 See section 2 |
| 10 | 4 Pillars (collapsible) | inline | ✅ | 🟢 Educational tiles |
| 11 | Pillar Info Modal (tap pillar opens it) | `PillarInfoModal.tsx` | ✅ | 🟢 |

**Floating overlays on Home**:
- `ChatFab` (chat bubble bottom right) — opens AI placeholder (Pro v2)
- `QuickActionsFab` (+ button bottom left) — Quick add menu
- `BottomSheet` — Water / Sleep / Fasting / Nutrition sheets

---

## 2️⃣ Dashboard Nutrition Chips (Horizontal Strip)

10 chips clickable directly from Home:

| # | Chip | Tab Route | Target Component | Status |
|---|---|---|---|---|
| 1 | 🥗 Today's Diet | `todays_diet` | `TodaysDietPreview.tsx` | 🟢 Working (we cleaned it today) |
| 2 | 🍽️ Build Plate | `plate_builder` | `PlateBuilder.tsx` | ⚠️ Needs test |
| 3 | 📔 Daily Log | `daily_log` | `DailyLog.tsx` | ⚠️ Needs test |
| 4 | 📤 Report | `weekly_report` | `WeeklyReport.tsx` | ⚠️ Needs test |
| 5 | 💧 Liquids | `liquids` | `LiquidsBrowser.tsx` | ⚠️ Needs test |
| 6 | 📚 Recipes | `recipe_browser` | `RecipeBrowser.tsx` | ⚠️ Needs test |
| 7 | 👤 Profile | `profile_editor` | `PatientProfileEditor.tsx` | ⚠️ Needs test |
| 8 | 📅 7-Day Chart | `weekly_chart` | `WeeklyChart.tsx` | ⚠️ Needs test |
| 9 | 🛒 Grocery List | `grocery_list` | `GroceryList.tsx` | ⚠️ Needs test |
| 10 | ❤️ Favorites | `favorites` | `FavoritesScreen.tsx` | ⚠️ Needs test |

---

## 3️⃣ Bottom Tab Bar (5 tabs)

| Tab | Default Route | Notes |
|---|---|---|
| 🏠 Home | `home` | Dashboard | ✅ Tested |
| 📔 Log | `logger` | `MealLoggerHub` (Voice + Barcode only — Photo removed Cat A) | 🟢 |
| ➕ Add | (FAB opens Quick Add) | `QuickAddFavoritesSheet.tsx` | ⚠️ Needs test |
| 📊 Track | `monitor` (Track Hub) | See section 4 | 🟢 Tested today |
| 👤 Me | `features_hub` (Me Hub) | See section 5 | 🟢 Tested today |

---

## 4️⃣ Track Hub (3 sub-tabs)

| # | Sub-tab | Tab Route | Component | Status |
|---|---|---|---|---|
| 1 | Vitals | `monitor` | `HealthMonitor.tsx` (charts) | 🟢 Browser-tested clean English |
| 2 | Symptoms | `symptoms` | `SymptomTracker.tsx` | ⚠️ Needs test |
| 3 | Cravings | `cravings` | `CravingsLogger.tsx` | ⚠️ Needs test |

---

## 5️⃣ Me Hub (4 sub-tabs)

| # | Sub-tab | Tab Route | Component | Status |
|---|---|---|---|---|
| 1 | All Features | `features_hub` | `FeaturesHub.tsx` (28+ features grid) | 🟢 Tested |
| 2 | Journey | `journey` | `ProtocolCalendar.tsx` (90-day) | ⚠️ Needs test |
| 3 | Lessons | `lessons` | `LessonsArchive.tsx` | 🟢 50 lessons live |
| 4 | Records | `reports_records` | `ReportsAndRecords.tsx` | ⚠️ Needs test |

---

## 6️⃣ FeaturesHub Catalogue (Behind "All Features" Sub-tab)

**7 categories, 28 features** (after Cat A deletions):

### 🩺 Tracking (7 features)
| # | Feature | Target Tab | Component | Status |
|---|---|---|---|---|
| 1 | Vitals | `monitor` | `HealthMonitor.tsx` | 🟢 |
| 2 | Symptoms | `symptoms` | `SymptomTracker.tsx` | ⚠️ |
| 3 | Cravings Logger | `cravings` | `CravingsLogger.tsx` | ⚠️ |
| 4 | Reports & Protocol | `medical_receipts` | `MedicalReceipts.tsx` (Generate Protocol works, Upload tab Pro v2) | 🟡 Partial |
| 5 | Doctor PDF | `doctor_report` | `DoctorReport.tsx` | ⚠️ |
| 6 | Progress Photos | `progress` | `ProgressPhotos.tsx` | ⚠️ |
| 7 | Saved Plans | `saved_plans` | `SavedPlans.tsx` | ⚠️ |

### 🌿 Heal From The Root Protocol (2 features)
| # | Feature | Target Tab | Status |
|---|---|---|---|
| 1 | 90-Day Journey | `journey` | ⚠️ |
| 2 | Cleanses Education | `cleanse_education` | ⚠️ |

### 📖 Learn (3 features)
| # | Feature | Target Tab | Status |
|---|---|---|---|
| 1 | Daily Lessons | `lessons` | 🟢 50 lessons + MP3s confirmed |
| 2 | **🔍 Ask Anything** (NEW · LocalFAQSearch) | `ai_health_coach` | 🟢 Just built today |
| 3 | Citation Library | `citation_library` | ⚠️ |

### 🍽️ Nutrition (10 features)
| # | Feature | Target Tab | Status |
|---|---|---|---|
| 1 | Diet Plan Generator | `planner` | ⚠️ Uses localDietService |
| 2 | Today's Diet (Swap Demo) | `todays_diet` | 🟢 Cleaned today |
| 3 | 7-Day Weekly Chart | `weekly_chart` | ⚠️ |
| 4 | 7-Day Grocery List | `grocery_list` | ⚠️ |
| 5 | Favorite Recipes | `favorites` | ⚠️ |
| 6 | Recipes Library | `recipes` | ⚠️ |
| 7 | Log Meal | `logger` | 🟢 Voice + Barcode work |
| 8 | Supplement Advisor | `supplement_advisor` | ⚠️ Rule-based, no AI |
| 9 | Lab Report Intake | `lab_intake` | ⚠️ |
| 10 | Body Measurements | `body_measurements` | ⚠️ |

### 🏃 Move (4 features)
| # | Feature | Target Tab | Status |
|---|---|---|---|
| 1 | Exercise Tracker | `exercise` | 🟢 MET-table local |
| 2 | Workout Library | `workout_library` | ⚠️ |
| 3 | Steps & Habit Streaks | `step_habit_tracker` | ⚠️ |
| 4 | Reminders | `reminders` | ⚠️ |

### 📓 Reflect (2 features — after Voice Notes removal)
| # | Feature | Target Tab | Status |
|---|---|---|---|
| 1 | Journal | `journal` | ⚠️ |
| 2 | Mood Calendar | `mood_calendar` | ⚠️ |

### 👨‍👩‍👧 Family (1 feature — after doctor-tools removal)
| # | Feature | Target Tab | Status |
|---|---|---|---|
| 1 | Family Mode | `family_mode` | ⚠️ |

### 🏆 Achievements (1 feature)
| # | Feature | Target Tab | Status |
|---|---|---|---|
| 1 | Motivation Hub | `challenges` | ⚠️ |

### ⚙️ Account (3 features)
| # | Feature | Target Tab | Status |
|---|---|---|---|
| 1 | Subscription | `subscription` | ⚠️ (no payment, UI only) |
| 2 | Privacy & Data | `privacy` | ⚠️ |
| 3 | Export & Backup | `export_backup` | ⚠️ |

---

## 7️⃣ Profile Modal (Avatar tap from header)

5 tabs inside ProfileModal:

| # | Tab | Section | Status |
|---|---|---|---|
| 1 | Personal | Name, Email, Phone, DOB, Gender, Profile Photo | ⚠️ |
| 2 | Health | Weight, Height, Conditions, Goals, Activity level, Diet, Religion, Allergies | ⚠️ |
| 3 | Nutrition | Resources (Online Shopping List only — we cleaned today) | 🟢 |
| 4 | App | Theme (Light/Dark/System) + Language Picker (4 langs) | 🟢 Tested |
| 5 | Privacy | Share Buttons + App Lock PIN (we built today) | 🟢 Just built |
| 6 | (Bottom) | Danger Zone — Reset All App Data | ⚠️ |

---

## 8️⃣ FAB / Floating Actions

| Element | Component | Status |
|---|---|---|
| ChatFab (bottom right, chat icon) | `ChatFab.tsx` → opens Chatbot (DELETED Cat A) | 🔴 Orphaned — need to fix click target |
| QuickActionsFab (bottom right area) | `QuickActionsFab.tsx` | ⚠️ Needs test |
| NotificationsPanel (Bell icon header) | `NotificationsPanel.tsx` | ⚠️ Needs test |

⚠️ **Issue spotted**: ChatFab still exists but Chatbot component was deleted. Click target broken!

---

## 9️⃣ Modal/Overlay Components

| Modal | Trigger | Component | Status |
|---|---|---|---|
| LessonModal | Click any lesson | `LessonModal.tsx` | 🟢 Tested |
| ProfileModal | Click avatar | `ProfileModal.tsx` | 🟢 Tested |
| WaterTracker BottomSheet | Tap water tile | `WaterTracker.tsx` | ⚠️ |
| SleepTracker BottomSheet | Tap sleep tile | `SleepTracker.tsx` | ⚠️ |
| FastingTracker BottomSheet | Tap fasting tile | `FastingTracker.tsx` | ⚠️ |
| TodaysNutritionSheet | Tap calories tile | `TodaysNutritionSheet.tsx` | ⚠️ |
| BiologicalClock (full) | Tap clock tile | `BiologicalClock.tsx` | ⚠️ |
| SwapBottomSheet | Tap swap on a recipe | `SwapBottomSheet.tsx` | ⚠️ |
| RecipeDetailModal | Tap recipe card | `RecipeDetailModal.tsx` | ⚠️ |
| QuickAddFavoritesSheet | Center + button | `QuickAddFavoritesSheet.tsx` | ⚠️ |
| EditFavoritesScreen | Edit favorites | `EditFavoritesScreen.tsx` | ⚠️ |
| ReportConfirmationModal | Lab analysis confirm | `ReportConfirmationModal.tsx` | ⚠️ |
| HandPortionGuide | Inside meal flows | `HandPortionGuide.tsx` | ⚠️ |

---

## 🔴 Known Issues / Improvements Needed

### Critical (must fix)
1. **ChatFab is orphaned** — clicks lead to deleted Chatbot. Should either:
   - Remove ChatFab from UI entirely, OR
   - Re-target ChatFab to open LocalFAQSearch (the new Ask Anything)
2. **Profile Modal opens via Avatar** — works but needs visual polish

### Medium (should fix)
3. **Many components untested** — 30+ ⚠️ items need quick browser pass
4. **NotificationsPanel** — likely needs same Hindi sub-label cleanup as Dashboard
5. **Subscription** — should show "Free forever in Light v1, Pro v2 coming" message
6. **ReportsAndRecords (Me Hub Records)** — needs audit
7. **Hand-portion guide** — should be language-aware

### Low (nice to have)
8. **Dark mode** — verify all components render in dark mode
9. **Tablet/Desktop layout** — verify breakpoints work
10. **PWA install banner** — add for mobile install prompt

---

## 📊 Summary Counts

| Category | Count |
|---|---|
| **Total ActiveTab routes** | 50 |
| **Routes actively used (in nav)** | ~35 |
| **Routes orphaned (no UI link)** | ~15 (coach_dashboard, multi_patient, patient_notes, appointment_calendar, prescription_generator, etc — all doctor-facing, intentionally hidden) |
| **Bottom Tab Bar tabs** | 5 |
| **Dashboard chips** | 10 |
| **FeaturesHub features** | 28 (visible) |
| **Modal/Overlay components** | 13+ |
| **🟢 Browser-tested working** | 8 |
| **⚠️ Needs test** | ~30 |
| **🔴 Known broken** | 1 (ChatFab orphan) |

---

## 🎯 Recommended Testing Order

Test these in this order — most-used to least-used:

### Round 1: Daily-use features (must work)
1. Home → Today's Lesson (open + MP3 play + Read mark)
2. Home → Calories tile → Nutrition Sheet
3. Home → Water tile → Water Tracker (+ button works)
4. Home → Sleep tile → Sleep Tracker
5. Home → Fasting tile → Fasting Tracker
6. Bottom Nav → Log → Voice meal logger
7. Bottom Nav → Log → Barcode scanner
8. Bottom Nav → Track → Vitals charts
9. Bottom Nav → Me → All Features → search
10. **Fix ChatFab** orphan first ⚠️

### Round 2: Weekly-use features
11. Today's Diet (Swap Demo)
12. 7-Day Weekly Chart
13. Grocery List
14. Recipes Library
15. Diet Plan Generator
16. 90-Day Journey calendar
17. Doctor PDF generation
18. Workout Library
19. Symptom Tracker
20. Mood Calendar

### Round 3: Occasional-use features
21. Citation Library
22. Lab Report Intake
23. Body Measurements
24. Step Habit Tracker
25. Reminders
26. Family Mode
27. Cleanses Education
28. Supplement Advisor
29. Saved Plans
30. Export & Backup
31. Privacy controls
32. Subscription page

---

*Use this document as a live testing checklist. Mark each ⚠️ as 🟢 (works), 🟡 (partial), or 🔴 (broken) as we test.*
