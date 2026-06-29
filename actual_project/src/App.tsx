

import React, { useState, useCallback, useEffect, useMemo, Suspense, lazy } from 'react';
import { UserData, DietPlan, Meal, JournalEntries, Reminder, DailyLogs, HealthMetric, FitnessData, CustomTracker, CustomTrackerEntry, Achievement, Challenge, ChallengeProgress, PrimaryNutrient, SecondaryNutrient, CustomRecipe, WorkoutLog, HealthMetricType, UnitSystem, SubscriptionPlan, Theme, SavedPlan } from './types';
// Bundle G (2026-05-23): Gemini imports REMOVED. Light v1 = pure local services.
// All 4 Gemini handlers (handleGeneratePlan/LogMeal/EstimateCalories/AnalyzeReport)
// were either deleted (dead code) or rewired to use local-only paths.
// R102 (2026-06-02) FINAL: services/geminiService.ts physically MOVED to
// .deleted_R102_audit/services/geminiService.ts. NOT in active codebase.
// Pro v2 plans documented in ARCHITECTURE-BLUEPRINT.md (future roadmap only).
import { generateLocalDietPlan } from './services/localDietService';
import { runLightV1SelfCheck } from './services/lightV1SelfCheck';
// Patch R61 (2026-05-27) — Round 36 C5: Lab→Plan bridge. Converts HealthMetric[]
// timeline → MetricInput so analyzeMetrics() can derive ConditionModifiers.
import { healthMetricsToInput } from './data/conditionRules';
import { useProtocolAchievements } from './hooks/useProtocolAchievements';
import { toLocalDateString } from './utils/dateUtils';
import * as healthService from './services/healthService';

// EAGER imports — needed on initial render (Header, Dashboard, FABs, Bottom nav)
import Header from './components/Header';
import HyperkalemiaERAlert from './components/HyperkalemiaERAlert';
// Clinical Safety: Hypertensive crisis alert (BP ≥ 180/120 mmHg — Risk #2)
import HypertensiveERAlert from './components/HypertensiveERAlert';
// Clinical Safety: Hyperglycaemic crisis alert (glucose ≥ 400 mg/dL — Risk #3)
import HyperglycemiaERAlert from './components/HyperglycemiaERAlert';
// Clinical Safety: Severe anemia alert (Hb < 7 g/dL — Risk #4)
import SevereAnemiaERAlert from './components/SevereAnemiaERAlert';
// Clinical Safety: Hypoxia alert (SpO2 < 92% — Risk #5)
import HypoxiaERAlert from './components/HypoxiaERAlert';
// Clinical Safety: Hyponatremia alert (Na < 125 mEq/L — Risk #6)
import HyponatremiaERAlert from './components/HyponatremiaERAlert';
// Clinical Safety: Hepatotoxicity alert (ALT > 200 U/L = 5× ULN — Risk #7, DILI)
import HepatotoxicityERAlert from './components/HepatotoxicityERAlert';
// Clinical Safety: Hypokalemia alert (K < 2.5 mEq/L — Risk #8, cardiac arrhythmia)
import HypokalemiaERAlert from './components/HypokalemiaERAlert';
// Clinical Safety: AKI alert (Creatinine > 3.0 mg/dL — Risk #9, stop metformin/NSAIDs)
import AcuteKidneyInjuryERAlert from './components/AcuteKidneyInjuryERAlert';
// Clinical Safety: Hyperbilirubinemia alert (Bilirubin > 3.0 mg/dL — Risk #10, jaundice / liver failure)
import HyperbilirubinemiaERAlert from './components/HyperbilirubinemiaERAlert';
// Clinical Safety: Extreme HbA1c alert (> 10% — Risk #11, HHS / hyperosmolar crisis risk)
import ExtremeHbA1cERAlert from './components/ExtremeHbA1cERAlert';
import { hasMetformin } from './utils/healthConditions';
// Clinical Safety: Hypoglycemia alert (glucose < 70 / < 54 mg/dL, high-risk med thresholds)
import HypoglycemiaAlert from './components/HypoglycemiaAlert';
// Clinical Safety: One-time informed consent before first plan generation
import ProtocolConsentScreen, { hasGivenConsent } from './components/ProtocolConsentScreen';
import SleepReminderBanner from './components/SleepReminderBanner';
import GuardBlockOverlay from './components/GuardBlockOverlay';
// Patch R61 (2026-05-27) — Round 36 H6: reusable SR announcement region
import AriaLiveRegion from './components/AriaLiveRegion';
// Patch R62 (2026-05-27) — Round 36 M6: error boundaries around critical paths
import ErrorBoundary from './components/ErrorBoundary';
import { evaluatePatientGuard } from './utils/patientGuard';
import { hasSGLT2 } from './utils/healthConditions';
import { CLINIC_CONFIG } from './data/clinicConfig';
// Patch R55 (2026-05-27) — Round 31 A1: Day 0 Commitment Contract
import CommitmentContract from './components/CommitmentContract';
// Patch R55 (2026-05-27) — Round 31 A5: Tiny Wins Celebration
import TinyWinCelebration from './components/TinyWinCelebration';
// Patch R58 (2026-05-27) — F1: Day-90 Before/After Card (the goosebumps moment)
// R67-M5: BeforeAfterCard lazy-loaded — only rendered at Day 90 (rare path)
const BeforeAfterCard = lazy(() => import('./components/BeforeAfterCard'));
import LoadingSpinner from './components/LoadingSpinner';
import BrandedSplash from './components/BrandedSplash';
import QuickActionsFab from './components/QuickActionsFab';
import ChatFab from './components/ChatFab';
import BottomTabBar from './components/BottomTabBar';
import SubTabNav, { SubTabItem } from './components/SubTabNav';
import Dashboard from './components/Dashboard';
// R99-δ (2026-05-30): compact placeholder shown on auto-diet surfaces while a
// pregnant / breastfeeding patient is held in Caring Mode (uncleared device).
import CaringModeDietHold from './components/CaringModeDietHold';
import { Activity, FileText, Bookmark, Crown, Trophy, BookOpen, Shield, Camera, Stethoscope, HeartPulse, Brain, Users, CalendarDays, Droplet, Sparkles } from 'lucide-react';

// LAZY imports — loaded on demand (other tabs / overlays / first-time flows)
const UserInputForm = lazy(() => import('./components/UserInputForm').then(m => ({ default: m.UserInputForm })));
const DietPlanDisplay = lazy(() => import('./components/DietPlanDisplay'));
const MealLoggerHub = lazy(() => import('./components/MealLoggerHub'));
const ExerciseLogger = lazy(() => import('./components/ExerciseLogger'));
const Journal = lazy(() => import('./components/Journal'));
const Recipes = lazy(() => import('./components/Recipes').then(m => ({ default: m.Recipes })));
const RemindersScreen = lazy(() => import('./components/Reminders').then(m => ({ default: m.Reminders })));
const HealthMonitor = lazy(() => import('./components/HealthMonitor'));
const LessonsArchive = lazy(() => import('./components/LessonsArchive'));
// VoiceMealLogger, PhotoMealLogger, BarcodeScanner now imported via MealLoggerHub
// (Dr. Srinivas 2026-05-13 — tabbed Log surface, one method at a time)
const PrivacyScreen = lazy(() => import('./components/PrivacyScreen'));
const ProgressPhotos = lazy(() => import('./components/ProgressPhotos'));
// AIWorkoutSuggester permanently deleted (2026-05-21 Cat A). WorkoutLibrary remains for non-AI routines.
const Challenges = lazy(() => import('./components/Challenges'));
// Round 2 audit fix (2026-05-23): Removed dead lazy imports — `Onboarding` and
// `WelcomeFlow` were lazy-imported but NEVER rendered. Onboarding.tsx and
// WelcomeFlow.tsx remain in /components/ marked @deprecated for backward compat,
// but App.tsx no longer pre-fetches them.
const SavedPlans = lazy(() => import('./components/SavedPlans').then(m => ({ default: m.SavedPlans })));
const ProfileModal = lazy(() => import('./components/ProfileModal'));
const Subscription = lazy(() => import('./components/Subscription'));
// Bundle G (2026-05-23): ReportConfirmationModal no longer imported — was only
// triggered by the dead Gemini-era handleAnalyzeReport flow. Component file
// preserved in /components/ for backward compat.
const OnboardingFlow = lazy(() => import('./components/OnboardingFlow'));
const LandingPage = lazy(() => import('./components/LandingPage'));
const LanguagePicker = lazy(() => import('./components/LanguagePicker'));
const QuickStart = lazy(() => import('./components/QuickStart'));
// R69-CONDITIONS (2026-05-27 night) — Medical Conditions slide restored
const MedicalConditionsStep = lazy(() => import('./components/MedicalConditionsStep'));
const BaselineTestRequisition = lazy(() => import('./components/BaselineTestRequisition'));
// R99-α-5 (2026-05-29 night) — replaces CommitmentContract in routing
const BodyFactoryEducation = lazy(() => import('./components/BodyFactoryEducation'));
const MedicalReceipts = lazy(() => import('./components/MedicalReceipts'));
const DoctorReport = lazy(() => import('./components/DoctorReport'));
const SymptomTracker = lazy(() => import('./components/SymptomTracker'));
const CravingsLogger = lazy(() => import('./components/CravingsLogger'));
const FamilyMode = lazy(() => import('./components/FamilyMode'));
const ProtocolCalendar = lazy(() => import('./components/ProtocolCalendar'));
const CleanseEducation = lazy(() => import('./components/CleanseEducation'));
const FeaturesHub = lazy(() => import('./components/FeaturesHub'));
const TodaysDietPreview = lazy(() => import('./components/TodaysDietPreview'));
const LiquidsBrowser = lazy(() => import('./components/LiquidsBrowser'));
const RecipeBrowser = lazy(() => import('./components/RecipeBrowser'));
const PatientProfileEditor = lazy(() => import('./components/PatientProfileEditor'));
const PlateBuilder = lazy(() => import('./components/PlateBuilder'));
const DailyLog = lazy(() => import('./components/DailyLog'));
const WeeklyReport = lazy(() => import('./components/WeeklyReport'));
// Patch R33 (2026-05-25) — Round 21 build warning fix: removed lazy import.
// Dashboard.tsx eager-imports SleepTracker (renders it inline always), so
// lazy() here was defeated — module ended up in main bundle anyway and Vite
// warned "dynamic import will not move module into another chunk". Using
// eager import to align with Dashboard's pattern and eliminate the warning.
import SleepTracker from './components/SleepTracker';

// Doctor-Admin routes INTENTIONALLY REMOVED from patient app (Light v1).
// Components remain in /components/ for future Doctor Admin Panel build:
//   • MultiPatientProfiles · PatientNotesLog · AppointmentCalendar
//   • PrescriptionGenerator · CoachDashboard
// Do NOT re-add case handlers without Sir's approval.
const WeeklyChart = lazy(() => import('./components/WeeklyChart'));
const FavoritesScreen = lazy(() => import('./components/FavoritesScreen'));
const GroceryList = lazy(() => import('./components/GroceryList'));
const EditFavoritesScreen = lazy(() => import('./components/EditFavoritesScreen'));
const QuickAddFavoritesSheet = lazy(() => import('./components/QuickAddFavoritesSheet'));
const NotificationsPanel = lazy(() => import('./components/NotificationsPanel'));
const ReportsAndRecords = lazy(() => import('./components/ReportsAndRecords'));
// AIHealthCoach permanently deleted (2026-05-21 Cat A). LocalFAQSearch replaced it (Cat B).
// R110 (2026-06-11) — DietMitraChat replaces LocalFAQSearch: full Gemma 3 1B
// streaming chat + Kokoro voice (Hindi + English Phase 1; TE/KN "voice coming soon" badge).
// LocalFAQSearch.tsx remains in /components/ for now; safe to delete in a follow-up cleanup.
const LocalFAQSearch = lazy(() => import('./components/LocalFAQSearch'));
const DietMitraChat = lazy(() => import('./components/dietmitra/DietMitraChat'));
const SupplementAdvisor = lazy(() => import('./components/SupplementAdvisor'));
const LabReportIntake = lazy(() => import('./components/LabReportIntake'));
const WorkoutLibrary = lazy(() => import('./components/WorkoutLibrary'));
const BodyMeasurementsTracker = lazy(() => import('./components/BodyMeasurementsTracker'));
const MoodCalendar = lazy(() => import('./components/MoodCalendar'));
const CitationLibrary = lazy(() => import('./components/CitationLibrary'));
const ExportBackup = lazy(() => import('./components/ExportBackup'));
const StepHabitTracker = lazy(() => import('./components/StepHabitTracker'));
import { useAppContext } from './components/AppContext';


export type ActiveTab = 'home' | 'planner' | 'saved_plans' | 'logger' | 'exercise' | 'ai_health_coach' | 'journal' | 'recipes' | 'reminders' | 'monitor' | 'medical_receipts' | 'doctor_report' | 'symptoms' | 'cravings' | 'family_mode' | 'journey' | 'cleanse_education' | 'challenges' | 'subscription' | 'lessons' | 'privacy' | 'progress' | 'features_hub' | 'todays_diet' | 'weekly_chart' | 'favorites' | 'grocery_list' | 'edit_favorites' | 'reports_records' | 'supplement_advisor' | 'lab_intake' | 'liquids' | 'recipe_browser' | 'profile_editor' | 'plate_builder' | 'daily_log' | 'weekly_report' | 'body_measurements' | 'sleep_tracker' | 'mood_calendar' | 'workout_library' | 'citation_library' | 'export_backup' | 'step_habit_tracker';

// Hub groupings — rendered as sub-tabs at top of content when active.
// Strategy v2 (2026-05-12): Track Hub focuses on health-data viewing.
// Personal records (Reports/Doctor PDF/Progress/Saved Plans) live in Me Hub.
// Base tabs (ids + icons) — labels are localized inside component (Rule 12, 2026-06-09)
const TRACK_HUB_TABS: SubTabItem[] = [
  { id: 'monitor', label: 'Vitals', icon: Activity },
  { id: 'symptoms', label: 'Symptoms', icon: HeartPulse },
  { id: 'cravings', label: 'Cravings', icon: Brain },
];
const TRACK_HUB_LABELS: Record<string, { vitals: string; symptoms: string; cravings: string }> = {
  en: { vitals: 'Vitals', symptoms: 'Symptoms', cravings: 'Cravings' },
  hi: { vitals: 'Vitals', symptoms: 'लक्षण', cravings: 'Cravings' },
  te: { vitals: 'Vitals', symptoms: 'లక్షణాలు', cravings: 'Cravings' },
  kn: { vitals: 'Vitals', symptoms: 'ಲಕ್ಷಣಗಳು', cravings: 'Cravings' },
};
const TRACK_HUB_IDS: ActiveTab[] = ['monitor', 'symptoms', 'cravings'];

// Me Hub: features index + journey content + personal records vault + account
const ME_HUB_TABS: SubTabItem[] = [
  { id: 'features_hub', label: 'All Features', icon: Sparkles },
  { id: 'journey', label: 'Journey', icon: CalendarDays },
  { id: 'lessons', label: 'Lessons', icon: BookOpen },
  { id: 'reports_records', label: 'Records', icon: FileText },
];
const ME_HUB_IDS: ActiveTab[] = ['features_hub', 'journey', 'lessons', 'reports_records', 'cleanse_education', 'family_mode', 'subscription', 'challenges', 'privacy', 'medical_receipts', 'doctor_report', 'saved_plans', 'progress'];

// ALL_ACHIEVEMENTS (legacy 6-item duplicate) removed 2026-06-03 (R112 dead-code cleanup):
// never referenced; also carried a stale "AI workout plan" string (Light v1 = no AI).
// Live achievements come from the inline literal below + Achievements.tsx PROTOCOL_ACHIEVEMENTS.

// Bundle G (2026-05-23): ReportConfirmationData interface removed — was used
// by deleted handleConfirmReportData / handleAnalyzeReport (Gemini-era flow).

const KG_TO_LBS = 2.20462;
const LBS_TO_KG = 0.453592;


export const App: React.FC = () => {
  const context = useAppContext();

  // Destructure all state and handlers from the context
  const {
    isAppReady, hasCompletedWelcomeFlow, setHasCompletedWelcomeFlow, hasCompletedOnboarding, setHasCompletedOnboarding,
    userData, setUserData, unitSystem, setUnitSystem, voice, setVoice, healthData, fitnessData, 
    secondaryNutrients, customRecipes, achievements, setAchievements, dailyLogs, setDailyLogs,
    handleSavePlan, handleFetchFitnessData, handleAddHealthMetric, dietPlan, setDietPlan
  } = context;
  
  // Language state — Sir's directive (2026-05-21): user picks language FIRST,
  // before seeing any content. No language mixing. Basic Indian languages only:
  // English, Hindi, Kannada, Telugu. Persisted as `zoro_language` in localStorage.
  // Also kept in React state for explicit prop pass-through (avoids localStorage timing).
  type AppLang = 'en' | 'hi' | 'kn' | 'te';
  const [currentLanguage, setCurrentLanguage] = useState<AppLang | null>(() => {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem('zoro_language');
    if (stored === 'en' || stored === 'hi' || stored === 'kn' || stored === 'te') return stored;
    return null;
  });
  const hasPickedLanguage = currentLanguage !== null;

  // Rule 12 — localized Track Hub tabs (2026-06-09)
  const _trkL = currentLanguage || 'en';
  const _trkLabels = TRACK_HUB_LABELS[_trkL] ?? TRACK_HUB_LABELS.en;
  const localizedTrackHubTabs: SubTabItem[] = [
    { id: 'monitor', label: _trkLabels.vitals, icon: Activity },
    { id: 'symptoms', label: _trkLabels.symptoms, icon: HeartPulse },
    { id: 'cravings', label: _trkLabels.cravings, icon: Brain },
  ];

  // Set body[data-lang] so the global CSS rule in index.html hides .font-hindi
  // sub-labels for non-Hindi users. Re-runs whenever language changes.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.dataset.lang = currentLanguage || 'en';
  }, [currentLanguage]);

  // Patch R51 (2026-05-26) — Round 27 S6-C1 PHI encryption migration.
  // On boot, migrate any existing plain-text PHI in localStorage to
  // AES-GCM encrypted form. Best-effort — runs once per app load.
  // Idempotent: if already encrypted (ENC: prefix) the helper is no-op.
  //
  // Patch R61 (2026-05-27) — Round 36 M1: also run the storage schema
  // migration registry FIRST, before any other storage touches the data.
  // This stamps the current STORAGE_VERSION and runs any pending shape
  // transforms (none in v1, but reserved for future bumps).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    (async () => {
      try {
        const {
          migrateUnencryptedKey,
          isSecureStorageAvailable,
          runMigrations,
        } = await import('./utils/secureStorage');
        // R61 M1 — schema migrations first (synchronous, fail-soft)
        runMigrations();
        if (!isSecureStorageAvailable()) {
          if (import.meta.env.DEV) {
            console.warn('[secureStorage] Web Crypto API not available — skipping PHI encryption');
          }
          return;
        }
        // Encrypt the main health record on first boot post-R51
        await migrateUnencryptedKey('googleHealthRecord_v3');
        // Encrypt user data backup
        await migrateUnencryptedKey('zoro:userData:backup');
        // Patch R53 (2026-05-27) — Round 29 E1-F2 fix:
        // Migrate remaining PHI keys (daily logs, symptoms, saved plans).
        // These contained meal logs, symptom data, diet plans — readable
        // plaintext from localStorage before this patch.
        await migrateUnencryptedKey('zoro:dailyLogs');
        await migrateUnencryptedKey('zoro:symptoms:byDate');
        await migrateUnencryptedKey('zoro:savedPlans');
        await migrateUnencryptedKey('zoro:journal');
        if (import.meta.env.DEV) {
          console.info('[secureStorage] PHI migration check complete (R53: 6 keys)');
        }
      } catch (err) {
        if (import.meta.env.DEV) console.warn('[secureStorage] Migration failed:', err);
      }
    })();
  }, []);

  // Patch R52 (2026-05-27) — Round 28 C3 fix: WIRE storage eviction.
  // storageQuota utility was built in R51 but `performStorageCleanup` was
  // NEVER CALLED — so quota exhaustion still caused silent data loss.
  // Now we check pressure at boot + every 5 minutes. When 'high' or
  // 'critical', run eviction automatically (keeps 90/180/365 day windows).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    const runIfNeeded = async () => {
      if (cancelled) return;
      try {
        const { getStoragePressure, performStorageCleanup } = await import('./utils/storageQuota');
        const pressure = getStoragePressure();
        if (pressure === 'high' || pressure === 'critical') {
          const result = performStorageCleanup();
          if (import.meta.env.DEV) {
            console.info('[storageQuota] Auto-eviction triggered:', pressure, result);
          }
        }
      } catch (err) {
        if (import.meta.env.DEV) console.warn('[storageQuota] Check failed:', err);
      }
    };
    runIfNeeded(); // immediate check at boot
    const id = setInterval(runIfNeeded, 5 * 60 * 1000); // re-check every 5 min
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  // Landing page state — first impression for non-onboarded visitors.
  // Persisted via localStorage. Sir's "App-Complete Before Infrastructure" directive (2026-05-21).
  const [hasSeenLanding, setHasSeenLanding] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('zoro_has_seen_landing') === 'true';
  });

  // UI and API response state that remains local to App.tsx
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatorError, setGeneratorError] = useState<string | null>(null);
  // Patch R61 (2026-05-27) — Round 36 H6: screen-reader announcement queue.
  // Single source for the global AriaLiveRegion mounted near the App root.
  // Plan generation, lab import, and major-state transitions push messages here.
  const [ariaAnnouncement, setAriaAnnouncement] = useState<string>('');
  const [ariaAssertive, setAriaAssertive] = useState<boolean>(false);
  // Patch R54 (2026-05-27) — Round 30 THE ONE THING: patient safety guard
  const [patientGuardResult, setPatientGuardResult] = useState<ReturnType<typeof evaluatePatientGuard> | null>(null);
  // showTinyWin state removed 2026-06-03 (R112) — was never set/read (dead state).
  // Patch R58 (2026-05-27) — F1: Day-90 Before/After Card
  const [showBeforeAfter, setShowBeforeAfter] = useState<boolean>(false);
  // R99-δ (2026-05-29) — Caring Mode: bumped when Dr. Srinivas clears THIS device
  // via the clearance PIN. isCaringModeCleared() reads localStorage (not userData /
  // healthData), so the caringModeHold memo below cannot see the clearance on its
  // own — this tick is its trigger to recompute. See caringModeGuard memo.
  const [caringClearTick, setCaringClearTick] = useState<number>(0);

  // Bundle G (2026-05-23): Removed dead Gemini-era state — loggedMeal/isLogging/
  // loggerError/exerciseEstimate/isEstimating/estimatorError/reportConfirmationData.
  // These were used only by 4 Gemini handlers (handleLogMeal, handleEstimateCalories,
  // handleAnalyzeReport, handleConfirmReportData) which were never wired to any
  // active UI. The current flows use VoiceMealLogger + ExerciseLogger + LabReportIntake
  // directly (all local, no API).
  // Round 2 audit fix (2026-05-23): Removed dead `aiWorkout` state and
  // `handleWorkoutGenerated` handler. AIWorkoutSuggester was permanently
  // deleted earlier (2026-05-21 Cat A); the state was orphaned ever since.

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  // R76 (2026-05-28): explicit React state for baseline acknowledgment so the
  // "I've completed my tests → Continue" button reliably unmounts the baseline
  // gate even when localStorage / React batching / Suspense pre-load interact.
  const [baselineAcknowledged, setBaselineAcknowledged] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('zoro_baseline_requisition_acknowledged') === 'true';
    } catch {
      return false;
    }
  });

  // Clinical Safety: one-time informed consent gate (must acknowledge before any plan)
  const [consentGiven, setConsentGiven] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return hasGivenConsent();
  });

  useEffect(() => {
    handleFetchFitnessData(); // Fetch mock data on mount
    const interval = setInterval(handleFetchFitnessData, 300000); // And every 5 minutes
    return () => clearInterval(interval);
  }, [handleFetchFitnessData]);

  // R102+ (2026-06-02) — Light v1 runtime self-check: defense-in-depth assertion
  // that NO AI client / API key is reachable at boot. Logs dev-info on success,
  // console.error on any regression. Does not throw — never crashes patient app.
  // See services/lightV1SelfCheck.ts for full check list.
  useEffect(() => {
    runLightV1SelfCheck();
  }, []);

  // Watch for Heal From The Root protocol milestones
  useProtocolAchievements({
    achievements,
    setAchievements,
    dailyLogs,
  });

  const handleGeneratePlan = useCallback(async (_isThinkingMode: boolean, _isAutopilot: boolean) => {
    // Bundle G (2026-05-23): Light v1 always uses the local "Heal From The Root"
    // diet engine. NO cloud API. Gemini path removed — Pro v2 will reintroduce.
    setIsGenerating(true);
    setGeneratorError(null);
    setDietPlan(null);
    try {
      // Patch R54 (2026-05-27) — Round 30 THE ONE THING:
      // Patient Archetype Safety Guard. Checks for contraindicated profiles
      // (pregnancy+insulin, T1D, CKD 4-5, chemo, transplant, eating disorder,
      // pediatric) BEFORE generating a plan. If blocked → show overlay + return.
      // Patch R58 — passes healthData for LADA autoantibody reflex check (BP1-Gap1C)
      const guard = evaluatePatientGuard(userData, healthData);
      if (!guard.canGenerate) {
        setPatientGuardResult(guard);
        setIsGenerating(false);
        return;
      }
      // Patch R61 (2026-05-27) — Round 36 C5: convert latest labs → MetricInput
      // so the plan engine can apply ConditionModifiers (CKD coconut-water hide,
      // MASLD fructose restrict, hyperthyroid iodine/cruciferous limit, etc.).
      const weightNum = parseFloat(String(userData.weight ?? ''));
      const heightNum = parseFloat(String(userData.height ?? ''));
      const labInput = healthMetricsToInput(
        healthData,
        Number.isFinite(weightNum) && weightNum > 0 ? weightNum : undefined,
        Number.isFinite(heightNum) && heightNum > 0 ? heightNum : undefined,
      );
      const plan = generateLocalDietPlan(userData, unitSystem, 7, labInput);
      setDietPlan(plan);
      // Patch R61 (2026-05-27) — Round 36 H6: SR announcement on plan ready.
      // Assertive because patient just initiated this action and the result is
      // the primary outcome they're waiting on.
      setAriaAssertive(true);
      setAriaAnnouncement('Your personalized Heal From The Root diet plan is ready. Scroll down to see today\'s meals.');
      setTimeout(() => setAriaAnnouncement(''), 5000);
      if (!achievements.some(a => a.id === 'planner')) {
          setAchievements(prev => [...prev, {
              id: 'planner', name: 'Master Planner', description: 'Generated your first 7-day diet plan.', icon: '🗓️', achievedOn: toLocalDateString() /* R73 H10 */
          }]);
      }
    } catch (e: unknown) {
      const errMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
      setGeneratorError(errMsg);
      // Patch R61 (2026-05-27) — Round 36 H6: SR announcement on error.
      setAriaAssertive(true);
      setAriaAnnouncement(`Diet plan generation failed: ${errMsg}. Please try again or contact the clinic at ${CLINIC_CONFIG.phoneNumbers[0]}.`);
      setTimeout(() => setAriaAnnouncement(''), 8000);
    } finally {
      setIsGenerating(false);
    }
  }, [userData, unitSystem, achievements, setAchievements, setDietPlan, healthData]);

  // ─── R99-δ (2026-05-29): CARING MODE hold for pregnancy / lactation ───────────
  // Sir's directive: detect pregnant / breastfeeding patients and show a soft, warm
  // safe-handoff note INSTEAD of an auto-generated diet (highest medico-legal exposure
  // + most vulnerable population). The supervised program is unlocked only by Dr.
  // Srinivas in person, via a clearance PIN (utils/caringMode.ts → GuardBlockOverlay).
  //
  // `caringModeGuard` is the full GuardResult when THIS profile is diverted to a WARM
  // hold, else null. Two ruleIds qualify: CARING_MODE (uncleared pregnant/lactating)
  // and — R99-ε (2026-05-30) — SUPERVISED_HOLD (uncleared advanced liver/kidney/heart,
  // active cancer, transplant, severe insulin resistance). Both are PIN-clearable warm
  // holds rendered by the same GuardBlockOverlay branch + gated by the same
  // caringModeHold surfaces, so one boolean drives both. (Name kept as caringModeHold
  // to avoid a wide rename — Operating Rule 3 regression risk.) caringClearTick is in
  // the deps so a PIN clearance (which flips isCaringModeCleared() in localStorage, NOT
  // in userData/healthData) forces a recompute — otherwise a freshly cleared patient's
  // newly generated plan would stay hidden.
  const caringModeGuard = useMemo(() => {
    if (!userData) return null;
    const g = evaluatePatientGuard(userData, healthData);
    return (g.ruleId === 'CARING_MODE' || g.ruleId === 'SUPERVISED_HOLD') && !g.canGenerate ? g : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData, healthData, caringClearTick]);
  const caringModeHold = caringModeGuard !== null;

  // R99-δ + Operating Rule 6 (existing-user state): a patient who completed onboarding
  // BEFORE Caring Mode existed — or who became pregnant later — may already have a
  // generated dietPlan in memory/storage. When the hold is active, surface the warm
  // note and clear any stale plan so she never follows an auto-diet she should not be
  // on yet. Scoped to the warm holds (CARING_MODE + SUPERVISED_HOLD — caringModeGuard
  // is null for every hard critical block), so this never interferes with the
  // contraindication overlays.
  // Dismissing the note (onClose → patientGuardResult = null) does NOT re-fire this
  // effect (caringModeGuard identity is unchanged), so read-only browsing is allowed.
  useEffect(() => {
    if (!caringModeGuard) return;
    setDietPlan(null);
    setPatientGuardResult(caringModeGuard);
  }, [caringModeGuard, setDietPlan]);

  // Bundle G (2026-05-23): Removed dead Gemini-era handlers (handleLogMeal,
  // handleClearLog, handleEstimateCalories). These were defined but never wired
  // to any active component. Active meal/exercise logging uses VoiceMealLogger +
  // ExerciseLogger (both local, no API).

  // Round 2 audit fix (2026-05-23): handleWorkoutGenerated removed (see above).

  // Bundle G (2026-05-23): Removed dead Gemini-era applyReportUpdates +
  // handleAnalyzeReport + handleConfirmReportData. These were used only by the
  // old AI-based medical report upload flow. The new flow uses LabReportIntake.tsx
  // (Tesseract.js LOCAL OCR + pdf.js text layer) which writes lab values directly
  // via useAppContext, no name-mismatch confirmation needed.

  // Wrapper for handleSavePlan to also handle navigation
  const handleSavePlanAndNavigate = (plan: DietPlan, name: string) => {
      const newTab = handleSavePlan(plan, name);
      if (newTab) {
          setActiveTab(newTab as ActiveTab);
      }
  }

  // --- Render Logic ---
  if (!isAppReady) {
    return <BrandedSplash />;
  }

  // NEW (2026-05-21): Two-screen pre-onboarding flow:
  //   1. LanguagePicker — user picks English / Hindi / Kannada / Telugu
  //   2. LandingPage    — brand-first impression in chosen language
  //   3. OnboardingFlow — 14-screen personal data capture
  //   4. Dashboard      — main app
  //
  // Sir's directive: NO language mixing, basic Indian languages only,
  // chosen language drives all subsequent UI.
  if (!hasPickedLanguage && !hasCompletedOnboarding) {
    return (
      <Suspense fallback={<BrandedSplash message="Loading..." />}>
        <LanguagePicker onSelect={(lang: AppLang) => {
          // setStoredLanguage is called inside LanguagePicker.
          // Also store explicitly in React state so LandingPage receives
          // the chosen language as a prop (no localStorage race condition).
          setCurrentLanguage(lang);
        }} />
      </Suspense>
    );
  }

  if (!hasSeenLanding && !hasCompletedOnboarding) {
    return (
      <Suspense fallback={<BrandedSplash message="Loading..." />}>
        <LandingPage
          language={currentLanguage || 'en'}
          onGetStarted={() => {
            localStorage.setItem('zoro_has_seen_landing', 'true');
            setHasSeenLanding(true);
          }}
        />
      </Suspense>
    );
  }

  // R99-α-1 (2026-05-29 night) — Sir's directive after Telugu-user discomfort audit:
  // ALL languages (en/hi/te/kn) now use the full OnboardingFlow. The previous
  // QuickStart routing for non-Hindi users hid the 15 reflective questions
  // (Sir's book PDF locked 2026-05-16) — Telugu users were missing the entire
  // "learning pages" Sir wanted them to see.
  //
  // OnboardingFlow.tsx is now fully multilingual via `data/onboardingTranslations.ts`.
  // Code-switching pattern (English technical terms + native script grammar) matches
  // Sir's author voice from the Telugu book. Kannada (kn) currently falls back to
  // English strings until Sir provides Kannada translations (next round).
  //
  // QuickStart.tsx kept in /components/ for future use (e.g., returning patient
  // fast-edit path) but no longer the default onboarding for any language.
  if (!hasCompletedWelcomeFlow || !hasCompletedOnboarding) {
    return (
      <Suspense fallback={<BrandedSplash message="Loading onboarding..." />}>
        <OnboardingFlow
          language={currentLanguage as 'en' | 'hi' | 'te' | 'kn'}
          onComplete={(initialUserData, unit) => {
            setUserData(prev => ({...prev, ...initialUserData}));
            setUnitSystem(unit);
            setHasCompletedWelcomeFlow(true);
            setHasCompletedOnboarding(true);
          }}
        />
      </Suspense>
    );
  }

  // R69-CONDITIONS (2026-05-27 night, post-R69 disaster audit) — Sir's directive:
  // The Medical Conditions slide was missing for QuickStart users (English/Telugu/Kannada).
  // Without it, BaselineTestRequisition received empty conditions+medications and could
  // not generate condition-specific tests (Anti-GAD for LADA, Anti-TPO for Hashimoto,
  // AMH for PCOS, FibroScan for fatty liver). Now collected explicitly between
  // onboarding completion and Commitment Contract.
  const medicalConditionsCompleted = (typeof window !== 'undefined')
    && localStorage.getItem('zoro_medical_conditions_completed') === 'true';
  if (!medicalConditionsCompleted) {
    return (
      <Suspense fallback={<BrandedSplash message="Loading..." />}>
        <MedicalConditionsStep
          patientName={userData?.name}
          language={currentLanguage as 'en' | 'hi' | 'te' | 'kn'}
          onComplete={(data) => {
            setUserData(prev => ({
              ...prev,
              otherConditions: data.otherConditions,
              medications: data.medications,
            }));
            try { localStorage.setItem('zoro_medical_conditions_completed', 'true'); } catch {}
            // Re-render — Commitment Contract is next gate
            setActiveTab(prev => prev);
          }}
          onSkip={() => {
            // Skip = empty conditions/medications (existing default behavior, but now explicit)
            try { localStorage.setItem('zoro_medical_conditions_completed', 'true'); } catch {}
            setActiveTab(prev => prev);
          }}
        />
      </Suspense>
    );
  }

  // R99-α-5 (2026-05-29 night) — Sir's directive: DELETE CommitmentContract.
  //
  // Reason: CommitmentContract showed 3 generic if-then commitments (6 AM ash
  // gourd juice, 8 AM probiotic milk, 9 PM citrus + olive oil) BEFORE the
  // patient understood their personal protocol, baseline lab values, or which
  // organ needed which nutrient. This violated MEMORY Rule 5 (false confidence
  // worse than no feature) — patient was committing to a generic template
  // protocol without context.
  //
  // REPLACEMENT: BodyFactoryEducation page using book Ch 2 organ-nutrient map.
  // 12 organ cards showing "salary" (nutrients) needed per organ + consequence
  // when salary stops. This educates the patient on WHY the baseline lab test
  // matters (reveals which worker is missing salary). Sets up real
  // personalized commitment LATER — after lab values + diet are generated.
  //
  // CommitmentContract.tsx is RETAINED in /components/ for future use at the
  // post-diet-generation stage (where personalized commitments would make
  // clinical sense). It is just no longer the default routing gate here.
  //
  // TinyWinCelebration was tied to commitment_signed — also disabled in this
  // pre-protocol stage. Will be re-triggered at appropriate post-diet moments
  // in a future round.
  const bodyFactoryEducationSeen = (typeof window !== 'undefined')
    && localStorage.getItem('zoro_body_factory_education_seen') === 'true';
  if (!bodyFactoryEducationSeen) {
    return (
      <Suspense fallback={<BrandedSplash message="Loading..." />}>
        <BodyFactoryEducation
          language={currentLanguage as 'en' | 'hi' | 'te' | 'kn'}
          onContinue={() => {
            // Re-render — next gate is BaselineTestRequisition
            setActiveTab(prev => prev);
          }}
        />
      </Suspense>
    );
  }

  // Sir's directive (2026-05-23): RESTORED mandatory Baseline Lab Test step.
  // After onboarding completes, before Dashboard unlocks, show Test Requisition.
  // Patient must explicitly acknowledge (Done or Skip) — both routes unlock Dashboard.
  //
  // Patch R76 (2026-05-28): Sir reported "Continue button not working". Root
  // cause: `baselineAcknowledged` was a plain const read inline from localStorage
  // at render time. When `onComplete` set localStorage + called setActiveTab('home'),
  // the re-render did NOT always re-read localStorage in the expected order
  // (React batching + Suspense pre-load could leak the previous Suspense child).
  // Fix: store acknowledgment in React state, explicitly setBaselineAcknowledged(true)
  // in onComplete. This guarantees the re-render unmounts the Suspense boundary
  // and reads the new state.
  if (!baselineAcknowledged) {
    return (
      <Suspense fallback={<BrandedSplash message="Loading..." />}>
        <BaselineTestRequisition
          patientName={userData?.name || 'Friend'}
          conditions={userData?.otherConditions || ''}
          medications={userData?.medications || ''}
          language={currentLanguage as 'en' | 'hi' | 'kn' | 'te'}
          onComplete={() => {
            try { localStorage.setItem('zoro_baseline_requisition_acknowledged', 'true'); } catch {}
            // R76 — explicit React state update guarantees re-render escapes the
            // baseline gate even if localStorage write throws or is stale.
            setBaselineAcknowledged(true);
            setActiveTab('home');
          }}
        />
      </Suspense>
    );
  }
  
  // Clinical Safety gate: show consent screen ONCE after all onboarding gates pass.
  // Only fires for users who have not yet acknowledged the protocol disclaimer.
  if (!consentGiven) {
    return (
      <ProtocolConsentScreen
        language={currentLanguage ?? 'en'}
        onConsent={() => setConsentGiven(true)}
      />
    );
  }

  const renderContent = () => {
    // R99-δ (2026-05-30) — Operating Rule 5 (patient safety) leak fix. Dismissing the
    // warm hold note returned the patient to the dashboard, from where they could still
    // reach a full auto-generated diet via these tabs. Sir's decision: "Hide auto-diet
    // (log meals, no auto-targets)." Covers BOTH warm holds — CARING_MODE (pregnancy/
    // lactation) and R99-ε SUPERVISED_HOLD (advanced organ / cancer / transplant /
    // severe IR). We gate every plan-DERIVED surface on caringModeHold
    // and return a warm placeholder BEFORE the switch — because these components are
    // lazy-loaded, an early return means they never even mount (leak-proof by
    // construction). This is reversible: a clinician PIN-clear flips isCaringModeCleared()
    // → caringModeGuard becomes null → caringModeHold false → the tabs render normally.
    // KEPT accessible (NOT plan-derived): logger, daily_log, weekly_report (log-based
    // summary), recipes/recipe_browser, liquids, lessons, contact/doctor, profile.
    const CARING_GATED_TABS = new Set<ActiveTab>([
      'todays_diet', 'weekly_chart', 'grocery_list', 'saved_plans', 'plate_builder',
    ]);
    if (caringModeHold && caringModeGuard && CARING_GATED_TABS.has(activeTab)) {
      return <CaringModeDietHold guard={caringModeGuard} onHome={() => setActiveTab('home')} />;
    }
    switch(activeTab) {
      case 'home': return <Dashboard navigateTo={setActiveTab} onOpenBeforeAfter={() => setShowBeforeAfter(true)} caringModeHold={caringModeHold} />;
      case 'planner': return (
        <>
          <UserInputForm onSubmit={handleGeneratePlan} isLoading={isGenerating} />
          {isGenerating && <div className="mt-8"><LoadingSpinner /></div>}
          {generatorError && <p className="mt-8 text-red-500">{generatorError}</p>}
          {/* R99-δ/ε: never show an auto-generated plan while a warm hold (CARING_MODE
              pregnancy/lactation OR SUPERVISED_HOLD advanced-condition) is active on an
              uncleared device — even a stale plan from a prior session. The plan returns
              automatically once Dr. Srinivas clears the device (caringClearTick →
              caringModeHold false). */}
          {dietPlan && !caringModeHold && (
            <div className="mt-8">
              {/* R62 M6: wrap heavy diet-plan render in error boundary so a bad
                  recipe/macro doesn't crash the whole app */}
              <ErrorBoundary contextLabel="Diet plan">
                <DietPlanDisplay plan={dietPlan} onSavePlan={handleSavePlanAndNavigate} />
              </ErrorBoundary>
            </div>
          )}
        </>
      );
      case 'saved_plans': return <SavedPlans />;
      case 'logger': {
        const addMealToLog = (meal: Partial<Meal>) => {
          const today = toLocalDateString();  // R73 H10: log under user's perceived "today"
          const fullMeal: Meal = {
            name: meal.name ?? 'Unknown meal',
            description: meal.description ?? '',
            calories: meal.calories ?? 0,
            protein: meal.protein ?? 0,
            carbs: meal.carbs ?? 0,
            fats: meal.fats ?? 0,
            ingredients: meal.ingredients ?? [],
            instructions: meal.instructions ?? '',
            sugar: meal.sugar,
            fiber: meal.fiber,
          };
          setDailyLogs(prev => ({
            ...prev,
            [today]: [...(prev[today] || []), fullMeal],
          }));
        };
        // Per Dr. Srinivas (2026-05-13): 3 methods stacked vertically caused
        // decision fatigue. Now tabbed: Voice / Photo / Barcode — one at a time,
        // last-used method remembered.
        // R63 F8.2: wrap MealLoggerHub in ErrorBoundary — VoiceMealLogger /
        // PhotoMealLogger / BarcodeScanner can throw on device permission errors,
        // camera API failures, and OpenFoodFacts network timeouts. Without a
        // boundary, these crashes take down the entire Dashboard + data access.
        return (
          <ErrorBoundary contextLabel="Meal logger">
            <MealLoggerHub
              onMealLogged={addMealToLog}
              isAnalysing={false}
              error={null}
            />
          </ErrorBoundary>
        );
      }
      case 'exercise': return (
        // AIWorkoutSuggester removed (2026-05-21 Cat A). Use WorkoutLibrary instead.
        // ExerciseLogger now self-contained with local MET-based calorie estimate (Light v1, no AI).
        <ExerciseLogger />
      );
      case 'ai_health_coach': return <DietMitraChat />;
      case 'journal': return <Journal />;
      case 'recipes': return <Recipes />;
      case 'reminders': return <RemindersScreen />;
      case 'monitor': return <HealthMonitor 
        data={context.healthData}
        onAddMetric={context.handleAddHealthMetric}
        onDeleteMetric={context.handleDeleteHealthMetric}
        connectedTrackers={context.connectedTrackers}
        onConnectTracker={context.handleToggleSocial}
        onDisconnectTracker={context.handleToggleSocial}
        fitnessData={context.fitnessData}
        customTrackers={context.customTrackers}
        customTrackerEntries={context.customTrackerEntries}
        onAddCustomTracker={context.handleAddCustomTracker}
        onDeleteCustomTracker={context.handleDeleteCustomTracker}
        onAddCustomTrackerEntry={context.handleAddCustomTrackerEntry}
        onDeleteCustomTrackerEntry={context.handleDeleteCustomTrackerEntry}
        journalEntries={context.journalEntries}
        dailyLogs={context.dailyLogs}
        userData={context.userData}
        navigateTo={setActiveTab}
      />;
      case 'medical_receipts': return <MedicalReceipts navigateTo={setActiveTab} />;
      case 'doctor_report': return <DoctorReport />;
      case 'symptoms': return <SymptomTracker />;
      case 'cravings': return <CravingsLogger />;
      case 'family_mode': return <FamilyMode />;
      case 'journey': return <ProtocolCalendar navigateTo={setActiveTab} />;
      case 'cleanse_education': return <CleanseEducation navigateTo={setActiveTab} />;
      case 'features_hub': return <FeaturesHub navigateTo={setActiveTab} />;
      case 'todays_diet': return <TodaysDietPreview navigateTo={setActiveTab} />;
      case 'liquids': return <LiquidsBrowser navigateTo={setActiveTab} />;
      case 'recipe_browser': return <RecipeBrowser navigateTo={setActiveTab} />;
      case 'profile_editor': return <PatientProfileEditor navigateTo={setActiveTab} />;
      case 'plate_builder': return <PlateBuilder navigateTo={setActiveTab} />;
      case 'daily_log': return <DailyLog navigateTo={setActiveTab} />;
      case 'weekly_report': return <WeeklyReport navigateTo={setActiveTab} />;
      case 'weekly_chart': return <WeeklyChart navigateTo={setActiveTab} />;
      case 'favorites': return <FavoritesScreen navigateTo={setActiveTab} />;
      case 'grocery_list': return <GroceryList navigateTo={setActiveTab} />;
      case 'edit_favorites': return <EditFavoritesScreen navigateTo={setActiveTab} />;
      case 'reports_records': return <ReportsAndRecords navigateTo={setActiveTab} />;
      case 'supplement_advisor': return (
        <ErrorBoundary contextLabel="Supplements">
          <SupplementAdvisor navigateTo={setActiveTab} />
        </ErrorBoundary>
      );
      // R62 M6: wrap OCR pipeline in error boundary — regex/image throws should
      // not crash the whole app and orphan the patient from their data
      case 'lab_intake': return (
        <ErrorBoundary contextLabel="Lab report import">
          <LabReportIntake navigateTo={setActiveTab} />
        </ErrorBoundary>
      );
      case 'workout_library': return <WorkoutLibrary navigateTo={setActiveTab} />;
      case 'body_measurements': return <BodyMeasurementsTracker navigateTo={setActiveTab} />;
      case 'mood_calendar': return <MoodCalendar navigateTo={setActiveTab} />;
      case 'sleep_tracker': return <SleepTracker />;
      case 'citation_library': return <CitationLibrary navigateTo={setActiveTab} />;
      case 'export_backup': return <ExportBackup navigateTo={setActiveTab} />;
      case 'step_habit_tracker': return <StepHabitTracker navigateTo={setActiveTab} />;
      case 'challenges': return <Challenges
        progress={context.challengeProgress}
        dailyLogs={context.dailyLogs}
        fitnessData={context.fitnessData}
        journalEntries={context.journalEntries}
        workoutLogs={context.workoutLogs}
        userChallenges={context.userChallenges}
        onAcceptChallenge={context.handleAcceptChallenge}
        userData={context.userData}
        achievements={context.achievements}
      />;
      case 'subscription': return <Subscription
        navigateTo={setActiveTab}
        currentPlan={context.subscriptionPlan}
        onPlanChange={context.setSubscriptionPlan}
      />;
      case 'lessons': return <LessonsArchive />;
      case 'privacy': return <PrivacyScreen />;
      case 'progress': return <ProgressPhotos />;
      default: return null;
    }
  };

  const inTrackHub = TRACK_HUB_IDS.includes(activeTab);
  const inMeHub = ME_HUB_IDS.includes(activeTab);

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#f5f5f5', fontFamily: 'var(--font-body)', maxWidth: '440px', margin: '0 auto', borderLeft: '1px solid rgba(201,150,58,0.1)', borderRight: '1px solid rgba(201,150,58,0.1)', boxShadow: '0 0 60px rgba(201,150,58,0.06)' }}>
      {/* Patch R53 (2026-05-27) — Round 29 C6-F3 CRITICAL fix:
          Hyperkalemia (K+ > 6.0) blocking ER overlay. Renders at z-9999 above
          everything else when latest potassium reading exceeds 6.0 mEq/L
          within the last 7 days. Patient must explicitly acknowledge the
          emergency before dismissing — closes "cardiac arrest banner-only"
          patient-safety gap. */}
      <HyperkalemiaERAlert healthData={context.healthData} language={currentLanguage ?? 'en'} />
      {/* Clinical Safety: Hypertensive crisis — BP ≥ 180/120 mmHg full-screen ER overlay.
          Risk #2 after hyperkalemia. Stroke / MI / aortic dissection risk within minutes.
          Non-dismissible until patient acknowledges. 4-language (en/hi/te/kn). */}
      <HypertensiveERAlert healthData={context.healthData} language={currentLanguage ?? 'en'} />
      {/* Clinical Safety: Hyperglycaemic crisis — glucose ≥ 400 mg/dL full-screen ER overlay.
          Risk #3. DKA / HHS — both life-threatening without immediate hospital treatment.
          onSGLT2 prop adds extra SGLT2 euglycemic-DKA warning in the overlay. */}
      <HyperglycemiaERAlert
        healthData={context.healthData}
        language={currentLanguage ?? 'en'}
        onSGLT2={hasSGLT2(userData?.medications)}
      />
      {/* Clinical Safety: Severe anemia — Hb < 7 g/dL urgent care overlay.
          Risk #4. High-output cardiac failure risk. PCOS/postpartum/CKD patients.
          Orange theme (urgent today, not immediate ER like red alerts). 30-day window. */}
      <SevereAnemiaERAlert healthData={context.healthData} language={currentLanguage ?? 'en'} />
      {/* Clinical Safety: Hypoxia — SpO2 < 92% full-screen ER overlay.
          Risk #5. Obese/post-COVID/HF/COPD patients. 24-hour window (SpO2 is acute).
          Severity: < 92% = red alert; < 88% = deeper red + CRITICAL pulse indicator. */}
      <HypoxiaERAlert healthData={context.healthData} language={currentLanguage ?? 'en'} />
      {/* Clinical Safety: Hyponatremia — Na < 125 mEq/L full-screen ER overlay.
          Risk #6. Seizure / brain herniation risk. Unique: protocol-stop warning
          (liquid phase must pause — excess free water worsens low sodium). */}
      <HyponatremiaERAlert healthData={context.healthData} language={currentLanguage ?? 'en'} />
      {/* Clinical Safety: Hepatotoxicity — ALT > 200 U/L (5× ULN) full-screen overlay.
          Risk #7. DILI from anti-TB drugs, statins, metformin, ayurvedic preps.
          Orange theme (urgent today). Special protocol note: diet is helping, not harming —
          acute ALT spike is medication-caused; do NOT stop diet; review medications urgently.
          14-day window (ALT stays elevated for weeks post-insult). */}
      <HepatotoxicityERAlert healthData={context.healthData} language={currentLanguage ?? 'en'} />
      {/* Clinical Safety: Hypokalemia — K < 2.5 mEq/L full-screen ER overlay.
          Risk #8. Cardiac arrhythmia (QT prolongation, torsades de pointes, VF).
          Red theme — immediate ER. Do-NOT-self-supplement warning (can overshoot
          to hyperkalemia). 7-day window. Furosemide + digoxin cross-warning. */}
      <HypokalemiaERAlert healthData={context.healthData} language={currentLanguage ?? 'en'} />
      {/* Clinical Safety: Acute Kidney Injury — Creatinine > 3.0 mg/dL ER overlay.
          Risk #9. AKI Stage 3. Stop NSAIDs + metformin (lactic acidosis risk at
          high creatinine). Aristolochic acid / contrast nephropathy warning.
          onMetformin prop shows critical STOP METFORMIN box. 7-day window. */}
      <AcuteKidneyInjuryERAlert
        healthData={context.healthData}
        language={currentLanguage ?? 'en'}
        onMetformin={hasMetformin(userData?.medications)}
      />
      {/* Clinical Safety: Hyperbilirubinemia — Bilirubin > 3.0 mg/dL ER overlay.
          Risk #10. Visible jaundice — liver failure / biliary obstruction / haemolysis.
          Amber theme (jaundice). Critical sub-threshold at 5.0 mg/dL (red pulse).
          India-specific malaria note (Karnataka: Plasmodium vivax/falciparum).
          Anti-TB DILI note. Protocol-reassurance: diet is helping, not harming.
          7-day window. */}
      <HyperbilirubinemiaERAlert healthData={context.healthData} language={currentLanguage ?? 'en'} />
      {/* Clinical Safety: Extreme HbA1c — > 10% full-screen ER overlay.
          Risk #11. HHS (Hyperosmolar Hyperglycemic State) risk — mortality 10–20%.
          Average glucose ~240 mg/dL sustained. India pattern: DO NOT stop meds on diet start.
          Davanagere 40°C+ summer heat compounds HHS risk. Protocol reassurance included.
          90-day staleness window (HbA1c = 3-month marker). */}
      <ExtremeHbA1cERAlert healthData={context.healthData} language={currentLanguage ?? 'en'} />
      {/* Clinical Safety: Hypoglycemia alert — glucose < 70 mg/dL warning, < 54 ER block.
          High-risk med thresholds: < 80 warning, < 60 ER. */}
      <HypoglycemiaAlert
        healthData={context.healthData}
        userData={userData}
        language={currentLanguage ?? 'en'}
      />
      {/* Patch R61 (2026-05-27) — Round 36 H6: global SR announcement region.
          Plan generation, lab import, error states push messages here. */}
      <AriaLiveRegion
        message={ariaAnnouncement}
        politeness={ariaAssertive ? 'assertive' : 'polite'}
      />
      {/* Patch R53 (2026-05-27) — Round 29 D8-F2 fix: 9 PM mandatory sleep
          reminder per Sir's protocol. Liver deep-repair window 10 PM – 2 AM. */}
      <SleepReminderBanner />
      {/* Patch R54 (2026-05-27) — Round 30 THE ONE THING: Patient Archetype
          Safety Guard. Renders when contraindicated profile detected before
          plan generation. Closes catastrophic failure modes C1-C4 from R30 audit. */}
      {patientGuardResult && !patientGuardResult.canGenerate && (
        <GuardBlockOverlay
          guard={patientGuardResult}
          onClose={() => setPatientGuardResult(null)}
          onCaringModeCleared={() => {
            // R99-δ: Dr. Srinivas entered the correct clearance PIN in person.
            // Dismiss the note and bump the tick so caringModeHold recomputes to
            // false — the supervised program is now available on this device.
            setPatientGuardResult(null);
            setCaringClearTick(t => t + 1);
          }}
          onOverride={
            patientGuardResult.overrideAvailable
              ? () => {
                  // R66-F1: Persist override decision to localStorage so the same
                  // guard doesn't re-fire on next session / plan-regeneration.
                  // Without this, parent who explicitly overrode ADOLESCENT_SUPERVISION
                  // faces the same block every time → abandonment risk.
                  try {
                    if (patientGuardResult.ruleId && typeof localStorage !== 'undefined') {
                      localStorage.setItem(
                        `zoro:guardOverride:${patientGuardResult.ruleId}`,
                        'true',
                      );
                    }
                  } catch {
                    // localStorage may fail (private browsing / disabled storage)
                    // Override is session-only — acceptable graceful degradation.
                  }
                  // Override: clear guard, regenerate plan with patient consent flag
                  // R61 C5: same Lab→Plan bridge applies to override path.
                  setPatientGuardResult(null);
                  const weightNumOv = parseFloat(String(userData.weight ?? ''));
                  const heightNumOv = parseFloat(String(userData.height ?? ''));
                  const labInputOv = healthMetricsToInput(
                    healthData,
                    Number.isFinite(weightNumOv) && weightNumOv > 0 ? weightNumOv : undefined,
                    Number.isFinite(heightNumOv) && heightNumOv > 0 ? heightNumOv : undefined,
                  );
                  const plan = generateLocalDietPlan(userData, unitSystem, 7, labInputOv);
                  setDietPlan(plan);
                }
              : undefined
          }
        />
      )}
      {/* Patch R58 (2026-05-27) — F1: Day-90 Before/After viral card.
          Renders as a modal overlay when showBeforeAfter is true. */}
      {showBeforeAfter && userData && (
        <BeforeAfterCard
          userData={userData}
          healthData={context.healthData}
          onClose={() => setShowBeforeAfter(false)}
        />
      )}
      {/* Patch R34 (2026-05-25) — Round 22 a11y fix: skip-to-content link.
          Hidden from sighted users; visible on keyboard focus.
          WCAG 2.4.1 Bypass Blocks compliance. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-[#C9963A] focus:text-black focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg focus:font-bold"
      >
        {/* R66-F5: Localized skip-to-content text for WCAG 2.4.1 in 4 languages */}
        {currentLanguage === 'hi' ? 'मुख्य सामग्री पर जाएँ'
          : currentLanguage === 'te' ? 'ప్రధాన కంటెంట్‌కు వెళ్లండి'
          : currentLanguage === 'kn' ? 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ'
          : 'Skip to main content'}
      </a>
      <Header
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onNavigate={setActiveTab}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      {/* Tier 1 Section 10.6 — Visible language switcher pill row (NOT settings-deep).
          PhonePe/GPay bury in settings = bad. Zoro shows it at top for chronic-disease 50+ cohort. */}
      <div style={{
        display: 'flex', gap: '6px', alignItems: 'center', justifyContent: 'center',
        padding: '8px 24px 6px',
        background: '#0f0f0f',
        borderBottom: '1px solid rgba(201,150,58,0.15)',
        position: 'sticky', top: '56px', zIndex: 29,
      }}>
        {(['en', 'hi', 'te', 'kn'] as const).map((lang) => {
          const isActive = (currentLanguage || 'en') === lang;
          const labels: Record<string, string> = { en: 'EN', hi: 'HI हि', te: 'TE తె', kn: 'KN ಕ' };
          return (
            <button
              key={lang}
              onClick={() => {
                // Sir (2026-06-07): the home-top language pill changed NOTHING because it
                // only updated React state (no reload). The Settings switcher and the
                // onboarding picker WORK because they persist zoro_language AND do a full
                // page reload — every surface (lessons text + audio) reads zoro_language via
                // getStoredLanguage() at render, so only a reload makes them all follow.
                // Match that proven path here so all three selectors stay in sync.
                // (Language-agnostic — same behaviour for all 4 langs, Rule 12.)
                try { localStorage.setItem('zoro_language', lang); } catch {}
                document.documentElement.lang = lang;
                window.location.reload();
              }}
              style={{
                padding: '4px 12px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 700,
                fontFamily: 'var(--font-body)',
                letterSpacing: '0.3px',
                border: isActive ? '1.5px solid #C9963A' : '1.5px solid rgba(255,255,255,0.12)',
                background: isActive ? '#C9963A' : 'transparent',
                color: isActive ? '#000000' : 'rgba(255,255,255,0.45)',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                minHeight: '28px',
                lineHeight: 1,
              }}
              aria-label={`Switch to ${lang}`}
              aria-pressed={isActive}
            >
              {labels[lang]}
            </button>
          );
        })}
      </div>

      {/* Track hub sub-navigation */}
      {inTrackHub && (
        <SubTabNav tabs={localizedTrackHubTabs} activeTab={activeTab} onChange={setActiveTab} hubLabel="Track" />
      )}

      {/* Me hub sub-navigation */}
      {inMeHub && (
        <SubTabNav tabs={ME_HUB_TABS} activeTab={activeTab} onChange={setActiveTab} hubLabel="Me" />
      )}

      <main
        id="main-content"
        className="container mx-auto p-4 sm:p-6 lg:p-8 pb-28"
        style={{ paddingBottom: 'calc(7rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <Suspense fallback={<div className="py-20"><LoadingSpinner /></div>}>
          {renderContent()}
        </Suspense>
      </main>

      {/* Floating Quick Actions FAB (bottom-left) */}
      <QuickActionsFab navigateToTab={setActiveTab} hidden={activeTab === 'ai_health_coach'} />

      {/* Floating Chat FAB (bottom-right) — opens AI Coach */}
      <ChatFab onOpen={() => setActiveTab('ai_health_coach')} hidden={activeTab === 'ai_health_coach'} />

      {/* Bottom navigation — 5 tabs replacing 14-tab horizontal scroll */}
      <BottomTabBar
        activeTab={activeTab}
        onChange={setActiveTab}
        onMePress={() => setActiveTab('features_hub')}
        onAddPress={() => setIsQuickAddOpen(true)}
      />

      {/* Customizable Quick-Add sheet (Add FAB target) */}
      <Suspense fallback={null}>
        <QuickAddFavoritesSheet
          open={isQuickAddOpen}
          onClose={() => setIsQuickAddOpen(false)}
          navigateTo={setActiveTab}
          onEditFavorites={() => setActiveTab('edit_favorites')}
        />
      </Suspense>

      {/* Notifications panel (bell icon target) */}
      <Suspense fallback={null}>
        <NotificationsPanel
          open={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
          navigateTo={setActiveTab}
        />
      </Suspense>

      
      <Suspense fallback={null}>
      {isProfileModalOpen && (
        <ProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => {
            // Patch R56 (2026-05-27) — Round 32 BP5-Gap5C fix:
            // Re-evaluate patient guard after profile changes. Patient may have
            // added pregnancy + insulin or other contraindicated combo via
            // ProfileModal — without this re-check, existing plan stays loaded
            // and patient sees no warning.
            // Patch R58 — also pass healthData for LADA lab reflex check
            const guard = evaluatePatientGuard(context.userData, context.healthData);
            if (!guard.canGenerate) {
              // R99-δ + R56: a now-blocked profile (incl. Caring Mode pregnancy /
              // lactation just added here) must not keep showing a previously
              // generated plan. Clear it so she never follows an auto-diet she
              // should not be on. For Caring Mode the caringModeGuard memo + effect
              // also hold it cleared until Dr. Srinivas unlocks the device.
              setDietPlan(null);
              setPatientGuardResult(guard);
            }
            setIsProfileModalOpen(false);
          }}
          onAppReset={() => {
            if (window.confirm("Are you sure? This will delete all your data permanently.")) {
              healthService.resetAllData().then(() => window.location.reload());
            }
          }}
          userData={context.userData}
          onUserDataChange={context.setUserData}
          profilePicture={context.profilePicture}
          onProfilePictureChange={context.setProfilePicture}
          unitSystem={context.unitSystem}
          onUnitSystemChange={context.setUnitSystem}
          theme={context.theme}
          onThemeChange={context.setTheme}
          voice={context.voice}
          onVoiceChange={(v) => context.setVoice(v)}
          connectedSocials={context.connectedTrackers}
          onToggleSocial={context.handleToggleSocial}
          primaryNutrient={context.primaryNutrient}
          onPrimaryNutrientChange={context.setPrimaryNutrient}
          secondaryNutrients={context.secondaryNutrients}
          onSecondaryNutrientsChange={context.setSecondaryNutrients}
        />
      )}
      {/* Bundle G (2026-05-23): ReportConfirmationModal removed.
          Was only triggered by handleAnalyzeReport (old Gemini AI report parsing)
          which is now deleted — LabReportIntake handles its own state directly. */}
      </Suspense>
    </div>
  );
};