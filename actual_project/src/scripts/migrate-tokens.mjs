/**
 * NutriRoot Design System — Tier 1 CSS Token Migration v2
 * 
 * Replaces Tailwind emerald/slate/violet/indigo/purple/blue/sky/teal/rose/amber
 * classes with hardcoded hex values matching the NutriRoot Forest+Gold palette.
 * 
 * Usage: node scripts/migrate-tokens.mjs
 */

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const PROJECT_ROOT = process.cwd();
const COMPONENTS_DIR = join(PROJECT_ROOT, 'components');

console.log('Project root:', PROJECT_ROOT);
console.log('Components dir:', COMPONENTS_DIR);

// All component files (original list + extras with banned colors)
const FILE_PATHS = [
  // Original list from master prompt
  'ProfileModal.tsx', 'DietPlanDisplay.tsx', 'ExerciseLogger.tsx',
  'ReversalProtocol.tsx', 'SupplementAdvisor.tsx', 'Recipes.tsx',
  'RecipeDetailModal.tsx', 'WeeklyChart.tsx', 'LabReportIntake.tsx',
  'Reminders.tsx', 'SymptomTracker.tsx', 'SwapBottomSheet.tsx',
  'Challenges.tsx', 'Journal.tsx', 'GroceryList.tsx', 'RecipeBrowser.tsx',
  'MoodCalendar.tsx', 'BaselineTestRequisition.tsx', 'FeaturesHub.tsx',
  'BodyFactoryEducation.tsx', 'MedicalConditionsStep.tsx', 'TopicModal.tsx',
  'Achievements.tsx', 'QuickActionsFab.tsx', 'DailyLessonCard.tsx',
  'StepHabitTracker.tsx', 'LoadingSpinner.tsx', 'BrandedSplash.tsx',
  'AppointmentCalendar.tsx', 'BeforeAfterCard.tsx', 'BiologicalClock.tsx',
  'BodyMeasurementsTracker.tsx', 'CaringModeDietHold.tsx', 'ChatFab.tsx',
  'ChipMealLogger.tsx', 'CitationLibrary.tsx', 'CleanseEducation.tsx',
  'CommitmentContract.tsx', 'CravingsLogger.tsx', 'DailyLog.tsx',
  'DoctorReport.tsx', 'EditFavoritesScreen.tsx', 'ExportBackup.tsx',
  'FamilyMode.tsx', 'FastingTracker.tsx', 'FavoritesScreen.tsx',
  'FirstWeekGuide.tsx', 'GuardBlockOverlay.tsx', 'HealthMonitor.tsx',
  'LandingQuiz.tsx', 'LiquidsBrowser.tsx', 'LocalFAQSearch.tsx',
  'MacroDistributionSelector.tsx', 'MealLoggerHub.tsx',
  'MedicalReceipts.tsx', 'MultiPatientProfiles.tsx',
  'NotificationsPanel.tsx', 'PatientNotesLog.tsx',
  'PatientProfileEditor.tsx', 'PillarInfoModal.tsx', 'PlateBuilder.tsx',
  'PrescriptionGenerator.tsx', 'PrivacyScreen.tsx', 'ProgressPhotos.tsx',
  'ProtocolCalendar.tsx', 'QuickAddFavoritesSheet.tsx', 'QuickAddModal.tsx',
  'ReportConfirmationModal.tsx', 'SavedPlans.tsx',
  'SleepReminderBanner.tsx', 'SleepTracker.tsx',
  'SlipRecoveryModal.tsx', 'TinyWinCelebration.tsx',
  'TodaysNutritionSheet.tsx', 'UserInputForm.tsx', 'VoiceMealLogger.tsx',
  'WaterTracker.tsx', 'WeeklyReport.tsx', 'WellbeingCheckIn.tsx',
  'WorkoutLibrary.tsx',
  // Dashboard
  'dashboard/GettingStarted.tsx', 'dashboard/BiologicalClockHero.tsx',
  'dashboard/TodaysMealHero.tsx', 'dashboard/JourneyHero.tsx',
  'dashboard/TodaysAction.tsx',
  // UI
  'ui/toast.tsx', 'ui/dialog.tsx',
  // Extra files with banned colors (not in original list but need migration)
  'BarcodeScanner.tsx', 'BookDownloadQR.tsx', 'CoachDashboard.tsx',
  'QuickStart.tsx', 'Subscription.tsx', 'ErrorBoundary.tsx',
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ─────────────────────────────────────────────────────────────────────────
// REPLACEMENT TABLE — Organized by color family
// Every replacement uses negative lookbehind for `dark:` prefix
// ─────────────────────────────────────────────────────────────────────────

const REPLACEMENTS = [];

// Helper to add replacements with dark: guard
function add(from, to) {
  REPLACEMENTS.push([from, to]);
}

// ===== EMERALD Backgrounds =====
add('bg-emerald-50', 'bg-[#E8F2EB]');
add('bg-emerald-100', 'bg-[#E8F2EB]');
add('bg-emerald-200', 'bg-[#E8F2EB]');
add('bg-emerald-300', 'bg-[#C8E0CE]');
add('bg-emerald-400', 'bg-[#3D7A52]');
add('bg-emerald-500', 'bg-[#2D5A3D]');
add('bg-emerald-600', 'bg-[#2D5A3D]');
add('bg-emerald-700', 'bg-[#1A3D28]');
add('bg-emerald-800', 'bg-[#1A3D28]');
add('bg-emerald-900', 'bg-[#0F2418]');

// ===== EMERALD Text =====
add('text-emerald-500', 'text-[#2D5A3D]');
add('text-emerald-600', 'text-[#2D5A3D]');
add('text-emerald-700', 'text-[#2D5A3D]');
add('text-emerald-800', 'text-[#1A3D28]');
add('text-emerald-900', 'text-[#1A3D28]');

// ===== EMERALD Borders =====
add('border-emerald-100', 'border-[#E8F2EB]');
add('border-emerald-200', 'border-[#E8F2EB]');
add('border-emerald-300', 'border-[#C8E0CE]');
add('border-emerald-400', 'border-[#3D7A52]');
add('border-emerald-500', 'border-[#2D5A3D]');
add('border-emerald-600', 'border-[#2D5A3D]');

// ===== EMERALD Rings =====
add('ring-emerald-100', 'ring-[#E8F2EB]');
add('ring-emerald-200', 'ring-[#E8F2EB]');
add('ring-emerald-300', 'ring-[#C8E0CE]');
add('ring-emerald-500', 'ring-[#2D5A3D]');

// ===== EMERALD Gradients =====
add('from-emerald-50', 'from-[#E8F2EB]');
add('from-emerald-100', 'from-[#E8F2EB]');
add('from-emerald-400', 'from-[#3D7A52]');
add('from-emerald-500', 'from-[#2D5A3D]');
add('from-emerald-600', 'from-[#2D5A3D]');
add('from-emerald-700', 'from-[#1A3D28]');
add('to-emerald-50', 'to-[#E8F2EB]');
add('to-emerald-100', 'to-[#E8F2EB]');
add('to-emerald-500', 'to-[#2D5A3D]');
add('to-emerald-600', 'to-[#2D5A3D]');
add('to-emerald-700', 'to-[#1A3D28]');
add('via-emerald-50', 'via-[#E8F2EB]');
add('via-emerald-500', 'via-[#2D5A3D]');

// ===== EMERALD Hover/Focus =====
add('hover:bg-emerald-50', 'hover:bg-[#E8F2EB]');
add('hover:bg-emerald-100', 'hover:bg-[#E8F2EB]');
add('hover:bg-emerald-600', 'hover:bg-[#2D5A3D]');
add('hover:bg-emerald-700', 'hover:bg-[#1A3D28]');
add('hover:text-emerald-600', 'hover:text-[#2D5A3D]');
add('hover:text-emerald-700', 'hover:text-[#2D5A3D]');
add('hover:border-emerald-300', 'hover:border-[#C8E0CE]');
add('hover:border-emerald-500', 'hover:border-[#2D5A3D]');
add('focus:border-emerald-500', 'focus:border-[#2D5A3D]');
add('focus:ring-emerald-200', 'focus:ring-[#E8F2EB]');
add('focus:ring-emerald-500', 'focus:ring-[#2D5A3D]');

// ===== SLATE Backgrounds (keep slate-900 for Twitter, slate-800 for overlays) =====
add('bg-slate-50', 'bg-[#F7F3EC]');
add('bg-slate-100', 'bg-[#EDE7D9]');
add('bg-slate-200', 'bg-[#EDE7D9]');
add('bg-slate-300', 'bg-[#D5CCB8]');

// ===== SLATE Text =====
add('text-slate-400', 'text-[#8AA08F]');
add('text-slate-500', 'text-[#7A9A82]');
add('text-slate-600', 'text-[#2D5A3D]');
add('text-slate-700', 'text-[#2D5A3D]');
add('text-slate-800', 'text-[#1A3D28]');
add('text-slate-900', 'text-[#1A3D28]');

// ===== SLATE Borders =====
add('border-slate-100', 'border-[#EDE7D9]');
add('border-slate-200', 'border-[#EDE7D9]');
add('border-slate-300', 'border-[#D5CCB8]');

// ===== SLATE Hover =====
add('hover:bg-slate-100', 'hover:bg-[#EDE7D9]');
add('hover:bg-slate-200', 'hover:bg-[#D5CCB8]');
add('hover:border-slate-300', 'hover:border-[#D5CCB8]');

// ===== SLATE Ring/Gradient =====
add('ring-slate-200', 'ring-[#EDE7D9]');
add('from-slate-50', 'from-[#F7F3EC]');
add('from-slate-100', 'from-[#EDE7D9]');
add('to-slate-100', 'to-[#EDE7D9]');
add('via-slate-50', 'via-[#F7F3EC]');

// ===== VIOLET (all banned → forest/gold-pale) =====
add('bg-violet-50', 'bg-[#FDF3DC]');
add('bg-violet-100', 'bg-[#FDF3DC]');
add('bg-violet-200', 'bg-[#FDF3DC]');
add('bg-violet-400', 'bg-[#3D7A52]');
add('bg-violet-500', 'bg-[#2D5A3D]');
add('bg-violet-600', 'bg-[#2D5A3D]');
add('bg-violet-700', 'bg-[#1A3D28]');
add('text-violet-500', 'text-[#2D5A3D]');
add('text-violet-600', 'text-[#2D5A3D]');
add('text-violet-700', 'text-[#2D5A3D]');
add('text-violet-800', 'text-[#1A3D28]');
add('text-violet-900', 'text-[#1A3D28]');
add('border-violet-100', 'border-[#FDF3DC]');
add('border-violet-200', 'border-[#E8F2EB]');
add('border-violet-300', 'border-[#C8E0CE]');
add('border-violet-400', 'border-[#3D7A52]');
add('border-violet-500', 'border-[#2D5A3D]');
add('border-violet-600', 'border-[#2D5A3D]');
add('ring-violet-200', 'ring-[#E8F2EB]');
add('ring-violet-500', 'ring-[#2D5A3D]');
add('from-violet-50', 'from-[#FDF3DC]');
add('from-violet-100', 'from-[#FDF3DC]');
add('from-violet-200', 'from-[#FDF3DC]');
add('from-violet-300', 'from-[#C8E0CE]');
add('from-violet-500', 'from-[#2D5A3D]');
add('from-violet-600', 'from-[#2D5A3D]');
add('from-violet-700', 'from-[#1A3D28]');
add('to-violet-50', 'to-[#FDF3DC]');
add('to-violet-100', 'to-[#FDF3DC]');
add('to-violet-200', 'to-[#FDF3DC]');
add('to-violet-300', 'to-[#C8E0CE]');
add('to-violet-500', 'to-[#2D5A3D]');
add('to-violet-600', 'to-[#2D5A3D]');
add('to-violet-700', 'to-[#1A3D28]');
add('via-violet-50', 'via-[#FDF3DC]');
add('hover:border-violet-300', 'hover:border-[#C8E0CE]');
add('hover:text-violet-600', 'hover:text-[#2D5A3D]');
add('focus-visible:ring-violet-500', 'focus-visible:ring-[#2D5A3D]');

// ===== INDIGO (same mapping as violet) =====
add('bg-indigo-50', 'bg-[#FDF3DC]');
add('bg-indigo-100', 'bg-[#FDF3DC]');
add('bg-indigo-200', 'bg-[#FDF3DC]');
add('bg-indigo-600', 'bg-[#2D5A3D]');
add('bg-indigo-700', 'bg-[#1A3D28]');
add('text-indigo-600', 'text-[#2D5A3D]');
add('text-indigo-700', 'text-[#2D5A3D]');
add('text-indigo-800', 'text-[#1A3D28]');
add('text-indigo-900', 'text-[#1A3D28]');
add('border-indigo-200', 'border-[#E8F2EB]');
add('border-indigo-600', 'border-[#2D5A3D]');
add('from-indigo-50', 'from-[#FDF3DC]');
add('from-indigo-700', 'from-[#1A3D28]');
add('to-indigo-50', 'to-[#FDF3DC]');
add('to-indigo-700', 'to-[#1A3D28]');

// ===== PURPLE (same mapping as violet) =====
add('bg-purple-50', 'bg-[#FDF3DC]');
add('bg-purple-100', 'bg-[#FDF3DC]');
add('text-purple-700', 'text-[#2D5A3D]');
add('text-purple-800', 'text-[#1A3D28]');
add('via-purple-50', 'via-[#FDF3DC]');
add('via-purple-700', 'via-[#1A3D28]');

// ===== BLUE (banned, except bg-slate-900 Twitter case) =====
add('bg-blue-50', 'bg-[#E8F2EB]');
add('bg-blue-100', 'bg-[#E8F2EB]');
add('bg-blue-500', 'bg-[#2D5A3D]');
add('bg-blue-600', 'bg-[#2D5A3D]');
add('bg-blue-700', 'bg-[#1A3D28]');
add('text-blue-400', 'text-[#3D7A52]');
add('text-blue-500', 'text-[#2D5A3D]');
add('text-blue-600', 'text-[#2D5A3D]');
add('text-blue-700', 'text-[#2D5A3D]');
add('text-blue-800', 'text-[#1A3D28]');
add('border-blue-200', 'border-[#E8F2EB]');
add('border-blue-500', 'border-[#2D5A3D]');
add('hover:bg-blue-700', 'hover:bg-[#1A3D28]');
add('from-blue-500', 'from-[#2D5A3D]');
add('to-blue-700', 'to-[#1A3D28]');

// ===== SKY (banned → gold/forest) =====
add('bg-sky-50', 'bg-[#FDF3DC]');
add('bg-sky-100', 'bg-[#FDF3DC]');
add('bg-sky-400', 'bg-[#C9963A]');
add('bg-sky-500', 'bg-[#C9963A]');
add('bg-sky-600', 'bg-[#C9963A]');
add('bg-sky-700', 'bg-[#2D5A3D]');
add('text-sky-500', 'text-[#C9963A]');
add('text-sky-600', 'text-[#C9963A]');
add('text-sky-700', 'text-[#2D5A3D]');
add('text-sky-800', 'text-[#2D5A3D]');
add('text-sky-900', 'text-[#1A3D28]');
add('border-sky-200', 'border-[#FDF3DC]');
add('border-sky-300', 'border-[#C8E0CE]');
add('border-sky-400', 'border-[#C9963A]');
add('border-sky-500', 'border-[#2D5A3D]');
add('border-sky-600', 'border-[#2D5A3D]');
add('ring-sky-500', 'ring-[#2D5A3D]');
add('hover:bg-sky-600', 'hover:bg-[#C9963A]');
add('hover:border-sky-700', 'hover:border-[#2D5A3D]');
add('from-sky-50', 'from-[#FDF3DC]');
add('from-sky-200', 'from-[#C8E0CE]');
add('from-sky-700', 'from-[#2D5A3D]');
add('to-sky-50', 'to-[#FDF3DC]');
add('to-sky-700', 'to-[#2D5A3D]');
add('via-sky-50', 'via-[#FDF3DC]');
add('via-sky-600', 'via-[#2D5A3D]');
add('via-sky-700', 'via-[#2D5A3D]');
add('to-sky-200', 'to-[#C8E0CE]');
add('text-sky-300', 'text-[#3D7A52]');
add('border-sky-100', 'border-[#FDF3DC]');

// ===== TEAL (banned → forest) =====
add('bg-teal-50', 'bg-[#E8F2EB]');
add('bg-teal-100', 'bg-[#E8F2EB]');
add('bg-teal-500', 'bg-[#2D5A3D]');
add('bg-teal-600', 'bg-[#2D5A3D]');
add('text-teal-600', 'text-[#2D5A3D]');
add('text-teal-700', 'text-[#2D5A3D]');
add('border-teal-200', 'border-[#E8F2EB]');
add('from-teal-50', 'from-[#E8F2EB]');
add('to-teal-50', 'to-[#E8F2EB]');
add('to-teal-300', 'to-[#C8E0CE]');
add('to-teal-600', 'to-[#2D5A3D]');
add('to-teal-700', 'to-[#1A3D28]');

// ===== FUCHSIA (banned → forest/gold-pale) =====
add('via-fuchsia-600', 'via-[#2D5A3D]');
add('to-fuchsia-50', 'to-[#FDF3DC]');
add('via-teal-50', 'via-[#E8F2EB]');
add('via-teal-500', 'via-[#2D5A3D]');
add('via-teal-600', 'via-[#2D5A3D]');

// ===== ROSE (→ red for error states) =====
add('text-rose-500', 'text-red-600');
add('text-rose-600', 'text-red-600');
add('text-rose-700', 'text-red-700');
add('text-rose-800', 'text-red-800');
add('text-rose-900', 'text-red-900');
add('bg-rose-50', 'bg-red-50');
add('bg-rose-100', 'bg-red-100');
add('bg-rose-200', 'bg-red-200');
add('bg-rose-600', 'bg-red-600');
add('border-rose-200', 'border-red-200');
add('border-rose-300', 'border-red-300');
add('border-rose-500', 'border-red-500');
add('hover:text-rose-700', 'hover:text-red-700');
add('hover:bg-rose-200', 'hover:bg-red-200');

// ===== ROSE Gradients (→ red) =====
add('via-rose-50', 'via-red-50');
add('via-rose-500', 'via-red-500');
add('via-rose-600', 'via-red-600');
add('via-rose-700', 'via-red-700');
add('to-rose-50', 'to-red-50');
add('to-rose-200', 'to-red-200');
add('to-rose-300', 'to-red-300');
add('to-rose-500', 'to-red-500');
add('to-rose-700', 'to-red-700');
add('from-rose-50', 'from-red-50');
add('from-rose-200', 'from-red-200');
add('from-rose-700', 'from-red-700');

// ===== ROSE Misc (→ red) =====
add('fill-rose-500', 'fill-red-500');
add('ring-rose-400', 'ring-red-400');
add('ring-rose-600', 'ring-red-600');
add('shadow-rose-300', 'shadow-red-300');
add('border-rose-100', 'border-red-100');
add('border-rose-400', 'border-red-400');
add('border-l-rose-600', 'border-l-red-600');
add('text-rose-400', 'text-red-400');
add('bg-rose-300', 'bg-red-300');
add('bg-rose-400', 'bg-red-400');
add('bg-rose-700', 'bg-red-700');
add('bg-rose-800', 'bg-red-800');
add('bg-rose-950', 'bg-red-950');

// ===== AMBER/ORANGE (pale → gold-pale, keep 500 for stars) =====
add('bg-amber-50', 'bg-[#FDF3DC]');
add('bg-amber-100', 'bg-[#FDF3DC]');
add('text-amber-600', 'text-[#C9963A]');
add('text-amber-700', 'text-[#C9963A]');
add('text-amber-800', 'text-[#C9963A]');
add('text-amber-900', 'text-[#C9963A]');
add('border-amber-200', 'border-[#FDF3DC]');
add('border-amber-300', 'border-[#C9963A]');
add('from-amber-50', 'from-[#FDF3DC]');
add('to-amber-50', 'to-[#FDF3DC]');
add('via-amber-50', 'via-[#FDF3DC]');
add('focus:ring-amber-400', 'focus:ring-[#C9963A]');
// Orange
add('text-orange-600', 'text-[#C9963A]');
add('text-orange-700', 'text-[#C9963A]');
add('text-orange-900', 'text-[#C9963A]');
add('bg-orange-50', 'bg-[#FDF3DC]');
add('bg-orange-100', 'bg-[#FDF3DC]');
add('border-orange-200', 'border-[#FDF3DC]');
add('border-orange-500', 'border-[#C9963A]');
add('border-orange-600', 'border-[#C9963A]');

// ===== Extra tokens =====
add('border-lime-400', 'border-[#C8E0CE]');
add('from-lime-50', 'from-[#E8F2EB]');
add('to-lime-50', 'to-[#E8F2EB]');

// ─────────────────────────────────────────────────────────────────────────
// Special gradient replacements
// ─────────────────────────────────────────────────────────────────────────

function replaceFullGradients(content) {
  // Full-card gradients → style={{ background: 'var(--cream)' }}
  // Before replacements
  content = content.replace(
    /bg-gradient-to-br\s+from-emerald-50\s+via-white\s+to-amber-50/g,
    'style={{ background: \'var(--cream)\' }}'
  );
  content = content.replace(
    /bg-gradient-to-b\s+from-white\s+to-emerald-50\/?\d*/g,
    'style={{ background: \'var(--cream)\' }}'
  );
  // After replacements
  content = content.replace(
    /bg-gradient-to-br\s+from-\[#E8F2EB\]\s+via-white\s+to-\[#FDF3DC\]/g,
    'style={{ background: \'var(--cream)\' }}'
  );
  content = content.replace(
    /bg-gradient-to-b\s+from-white\s+to-\[#E8F2EB\]\/?\d*/g,
    'style={{ background: \'var(--cream)\' }}'
  );
  // emerald-50/40 variant
  content = content.replace(
    /bg-gradient-to-b\s+from-white\s+to-emerald-50\/\d+/g,
    'style={{ background: \'var(--cream)\' }}'
  );
  // Tab nav gradient pattern
  content = content.replace(
    /bg-gradient-to-b\s+from-white\s+to-emerald-50\/?\d*\[\^\\\/\]/g,
    'style={{ background: \'var(--cream)\' }}'
  );
  return content;
}

function replaceStandaloneBgWhite(content) {
  // bg-white (not followed by / for opacity) → cream
  content = content.replace(
    /(?<!dark:|class="[^"]*)bg-white(?!\/\d)/g,
    'bg-[#F7F3EC]'
  );
  return content;
}

function replaceAvatarGradient(content) {
  content = content.replace(
    /from-emerald-400\s+via-amber-400\s+to-violet-500/g,
    'from-[#3D7A52] via-[#C9963A] to-[#2D5A3D]'
  );
  return content;
}

// ─────────────────────────────────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────────────────────────────────

let totalReplacements = 0;
let processedFiles = 0;

for (const fileRel of FILE_PATHS) {
  const filePath = join(COMPONENTS_DIR, fileRel);

  try {
    let content = readFileSync(filePath, 'utf-8');
    let originalContent = content;
    let fileReplacements = 0;

    // Phase 1: Special patterns (before simple replacements)
    const afterGradients = replaceFullGradients(content);
    const afterAvatar = replaceAvatarGradient(afterGradients);
    content = afterAvatar;

    // Phase 2: Simple pattern replacements
    for (const [pattern, replacement] of REPLACEMENTS) {
      // Must NOT match if preceded by `dark:` or `focus-visible:`
      // Actually, we DO want to match focus-visible: patterns that have `ring-violet-500` - let me reconsider
      // The instruction says "Do NOT modify any `dark:` prefixed classes"
      // But focus-visible: is NOT dark: so we should modify it
      // The issue is that if a class like `ring-violet-500` appears standalone, we want to replace it.
      // If it appears as `dark:ring-violet-500`, we do NOT want to replace the `ring-violet-500` part.
      const regex = new RegExp(`(?<!dark:)${escapeRegex(pattern)}`, 'g');
      const matches = content.match(regex);
      if (matches) {
        fileReplacements += matches.length;
        content = content.replace(regex, replacement);
      }
    }

    // Phase 3: bg-white standalone
    const bgWhiteBefore = (content.match(/(?<!dark:|\/)bg-white(?!\/|\w)/g) || []).length;
    if (bgWhiteBefore > 0) {
      // Only replace bg-white that is not preceded by dark: and not followed by /
      // More precise: match bg-white as a standalone class
      content = content.replace(/(?<=["'\s])bg-white(?=["'\s])/g, 'bg-[#F7F3EC]');
      fileReplacements += bgWhiteBefore;
    }

    if (content !== originalContent) {
      writeFileSync(filePath, content, 'utf-8');
      totalReplacements += fileReplacements;
      processedFiles++;
      console.log(`✅ ${fileRel} — ${fileReplacements} replacements`);
    } else {
      console.log(`⏭️  ${fileRel} — no changes`);
    }
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.error(`❌ ${fileRel} — FILE NOT FOUND`);
    } else {
      console.error(`❌ ${fileRel} — Error: ${err.message}`);
    }
  }
}

console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
console.log(`📊 Migration complete!`);
console.log(`   Files modified: ${processedFiles} / ${FILE_PATHS.length}`);
console.log(`   Total replacements: ${totalReplacements}`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
