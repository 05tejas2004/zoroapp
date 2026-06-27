import React, { useState, useEffect, useMemo } from 'react';
import type { UserData, Reminder } from '../types';
import type { ActiveTab } from '../App';
import { useAppContext } from './AppContext';
// Sir's directive (2026-05-21): Light v1 = ZERO API integrations. Removed
// imports of generateDailyBriefingText + generateSpeech + useAudioPlayer.
// MorningBriefing component removed — it called Gemini on every page load.
// Pro v2 will reintroduce AI-personalised morning briefing on top of this.
import {
  Sparkles, ChefHat, Flame, Dumbbell, Utensils, CalendarDays, PenLine,
  Bell, ArrowRight, Moon, Brain, BookOpen, Activity, Mic, Leaf, Stethoscope,
  ChevronDown, ChevronUp,
} from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import DailyLessonCard from './DailyLessonCard';
import { useStreak } from '../hooks/useStreak';
import { toLocalDateString } from '../utils/dateUtils';
import WaterTracker from './WaterTracker';
import SleepTracker from './SleepTracker';
import PillarInfoModal, { type Pillar } from './PillarInfoModal';
import BiologicalClock from './BiologicalClock';
import FastingTracker from './FastingTracker';
import BottomSheet from './ui/BottomSheet';
import JourneyHero from './dashboard/JourneyHero';
import TodaysAction from './dashboard/TodaysAction';
import TodaysMealHero from './dashboard/TodaysMealHero';
import BiologicalClockHero, { type ClockHeroMode } from './dashboard/BiologicalClockHero';
import TodaysNutritionSheet from './TodaysNutritionSheet';
import GettingStarted from './dashboard/GettingStarted';
// Patch R58 (2026-05-27) — BP11-Gap11B: "Feeling worse" daily check-in
import WellbeingCheckIn from './WellbeingCheckIn';
// Patch R61 (2026-05-27) — Round 36 C7: First-Week Guide (Days 1-7 checklist).
// Self-dismissing after Day 7; reduces Day-14 dropout per Laranjo 2020.
import FirstWeekGuide, { shouldShowFirstWeekGuide } from './FirstWeekGuide';
// R62 (2026-05-27) — Round 36 H9: Family Share (kept — functional, not personal-data)
// R63b: TestimonialsDisplay removed — patient testimonials live in the book now,
// not in the app. App focuses on functional patient tools.
import ShareProfileButton from './ShareProfileButton';
// Patch R61 (2026-05-27) — Round 36 H6 + THE ONE: streak milestone announcements.
// Reusable SR announcement region for streak milestones (7/14/30/60/90 days).
import AriaLiveRegion from './AriaLiveRegion';
import { useFastingWindow } from '../hooks/useFastingWindow';
// Patch R51 (2026-05-26) — Round 27 F8: renamed tileSources → tileHooks
// (file contains React hooks, not data sources — naming was misleading)
import { useWaterToday, useSleepLastNight, useCurrentOrgan, useSymptomsToday } from './dashboard/tileHooks';
import TrendChart from './TrendChart';
import { loadRecentLogs as loadRecentLogsImpl } from '../utils/dailyLogStorage';
import { CLINIC_CONFIG } from '../data/clinicConfig';

// 24h "HH:MM" → 12h "h:MM AM/PM" (Patch R16, 2026-05-25)
function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hh, mm] = time24.split(':');
  const hour = parseInt(hh, 10);
  if (isNaN(hour)) return time24;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${hour12}:${mm} ${period}`;
}

interface DashboardProps {
  navigateTo: (tab: ActiveTab) => void;
  /** Patch R58 — F1: opens the Day-90 Before/After card */
  onOpenBeforeAfter?: () => void;
  /**
   * R99-δ (2026-05-30) — Operating Rule 5. True when a pregnant / breastfeeding
   * patient is held in Caring Mode on an uncleared device. While held, the dashboard
   * hides every auto-DIET surface (the "next meal" hero + the plan-derived quick
   * chips) so she is never nudged toward an auto-generated diet. Manual food logging,
   * lessons, liquids, recipes and contact-doctor stay open. Flips back to false the
   * moment Dr. Srinivas clears the device via the clinician PIN.
   */
  caringModeHold?: boolean;
}

// MorningBriefing REMOVED (2026-05-21) — Sir's directive: Light v1 = no API.
// It called generateDailyBriefingText (Gemini) on every page load. Will return
// in Pro v2 as AI-personalised briefing on top of today's lesson tip.

// ─── Mini macro bar for compact tile (Carbs/Fat/Protein) ───────────────────
const MiniMacroBar: React.FC<{ label: string; current: number; target: number; pct: number; color: string; unit: string }> = ({ label, current, target, pct, color, unit }) => (
  <div>
    <div className="flex justify-between mb-0.5 text-[12px]">
      <span className="font-bold text-[#4A4A4A]">{label}</span>
      <span className="text-[#7A7A7A] font-mono">
        {Math.round(current)}{unit} / {target}{unit}
      </span>
    </div>
    <div className="h-1 bg-[#EDE7D9] rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

// ─── Full-screen snap slider (MFP/Healthify pattern) ──────────────────────
// Each child renders one-per-screen. Swipe horizontally to reveal next.
// Page indicator dots at bottom show active position + total count.
const SnapSlider: React.FC<{
  items: React.ReactNode[];
  ariaLabel: string;
  /** Tailwind color class for the active dot (default emerald). */
  activeDotColor?: string;
  /** Localized "of" word (e.g. "में से" / "లో" / "ರಲ್ಲಿ"). Default: 'of' */
  ofLabel?: string;
  /** Localized swipe arrow label. Default: 'swipe →' */
  arrowLabel?: string;
}> = ({ items, ariaLabel, activeDotColor = 'bg-[#2D5A3D]', ofLabel = 'of', arrowLabel = 'swipe →' }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const child = el.firstElementChild as HTMLElement | null;
      if (!child) return;
      const step = child.offsetWidth + 12; // gap-3 = 12px
      const idx = Math.round(el.scrollLeft / step);
      setActive(Math.max(0, Math.min(items.length - 1, idx)));
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [items.length]);

  return (
    <>
      <div
        ref={ref}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-1 -mx-1 px-1"
        aria-label={ariaLabel}
        role="region"
      >
        {items.map((item, i) => (
          <div key={i} className="shrink-0 snap-center w-full">
            {item}
          </div>
        ))}
      </div>
      {/* Page-indicator dots */}
      <div className="flex justify-center gap-1.5 mt-2" aria-hidden>
        {items.map((_, i) => (
          <span
            key={i}
            className={`rounded-full transition-all duration-300 ${
              i === active
                ? `h-1.5 w-5 ${activeDotColor}`
                : 'h-1.5 w-1.5 bg-[#EDE7D9]'
            }`}
          />
        ))}
      </div>
      <p className="text-center text-[12px] text-[#7A7A7A] mt-1">
        {active + 1} {ofLabel} {items.length} · {arrowLabel}
      </p>
    </>
  );
};

// ─── Snapshot Grid (Cloudy Design v2 pattern) ─────────────────────────────
// 2-column grid that mirrors the design zip: all metric tiles visible at once.
// Last item can take full width (e.g. Symptoms row) when `lastFullWidth` is true.
const SnapshotGrid: React.FC<{ items: React.ReactNode[]; lastFullWidth?: boolean }> = ({ items, lastFullWidth }) => (
  <div className="grid grid-cols-2 gap-3">
    {items.map((item, i) => {
      const isLast = i === items.length - 1;
      const cls = lastFullWidth && isLast ? 'col-span-2' : '';
      return (
        <div key={i} className={cls}>
          {item}
        </div>
      );
    })}
  </div>
);

// ─── Main Dashboard ─────────────────────────────────────────────────────────
const Dashboard: React.FC<DashboardProps> = ({ navigateTo, onOpenBeforeAfter, caringModeHold = false }) => {
  const { userData, dailyLogs, reminders, voice } = useAppContext();

  // Sir's directive (2026-05-21): Light v1 = no language mixing.
  // Show Hindi sub-labels only when chosen language is Hindi. Clean monolingual
  // experience for Telugu/Kannada/English users.
  // R102+ (2026-06-02): Sir reported Dashboard greeting/date/streak leaking English
  // in te/hi/kn. Now resolve current language properly and use Intl.DateTimeFormat
  // with native locale plus translated greeting + streak labels.
  const currentLang: 'en' | 'hi' | 'te' | 'kn' = (() => {
    if (typeof window === 'undefined') return 'en';
    const stored = localStorage.getItem('zoro_language');
    return stored === 'hi' || stored === 'te' || stored === 'kn' ? stored : 'en';
  })();
  // R103+ (2026-06-02) — Sir's directive + Rule 12: Dashboard section headers,
  // tiles, chips, and "View all" links localize in all 4 languages (en/hi/te/kn).
  // Replaces the legacy `isHindiUser ? ' · X' : ''` 2-lang pattern.
  const D = ({
    en: {
      trackBody: 'Track Your Body',
      todaysSnapshot: "Today's Snapshot",
      fourPillars: '4 Pillars',
      healFromTheRoot: 'Heal From The Root',
      learn: 'Learn',
      nutrition: 'Nutrition',
      startHealingToday: 'Start your healing today',
      logFirstMealNote: 'Log your first meal to see calories and macros come alive.',
      tapToBegin: 'Tap to begin →',
      chipTodaysDiet: "🥗 Today's Diet",
      chipBuildPlate: '🍽️ Build Plate',
      chipWeekChart: '📅 7-Day Chart',
      chipGroceryList: '🛒 Grocery List',
      chipDailyLog: '📔 Daily Log',
      chipReport: '📤 Report',
      chipLiquids: '💧 Liquids',
      chipRecipes: '📚 Recipes',
      chipProfile: '👤 Profile',
      chipFavorites: '❤️ Favorites',
      viewAll: 'View all →',
      noRemindersYet: 'No reminders yet',
      tapToAdd: 'tap to add',
      tileCalories: 'Calories',
      tilePlate: "Today's Plate",
      plateVeg: 'Vegetables + Salad',
      plateProtein: 'Protein',
      plateMillet: 'Low-GI millet · optional',
      plateGhee: 'Ghee — essential',
      plateGuide: 'How to fill your plate →',
      tileCarbs: 'Carbs',
      tileFat: 'Fat',
      tileProtein: 'Protein',
      tileWater: 'Water',
      tileSleep: 'Sleep',
      tileFasting: 'Fasting',
      tileSymptoms: 'Symptoms',
      pillarFood: 'Food',
      pillarWorkouts: 'Workouts',
      pillarSleep: 'Sleep',
      pillarMind: 'Mind',
      pillarFoodDesc: 'What heals · what harms',
      pillarWorkoutsDesc: 'Movement = medicine',
      pillarSleepDesc: 'Repair window — 10 PM',
      pillarMindDesc: 'Cortisol · stress · calm',
      pillarsTagline: 'Food · Workouts · Sleep · Mind — 4 pillars of Heal From The Root',
      // ── Swipe indicator ──
      swipeOf: 'of', swipeArrow: 'swipe →',
      // ── Water tile ──
      waterGlasses: 'glasses', waterToGoal: 'to goal',
      waterGoalDone: '✓ Goal reached', waterLogCta: 'Log →',
      // ── Sleep tile ──
      sleepSuperpower: 'Sleep is your superpower',
      sleepTrackDesc: 'Track tonight\'s sleep · See how it shapes your healing.',
      sleepLastNight: 'last night',
      sleepLate: '⚠ Slept after 11 PM',
      sleepGoldenBadge: '✓ Golden window',
      sleepGoldenLabel: 'Golden window: Bed by 10 PM',
      sleepGoal: 'Goal 8h', sleepLogCta: 'Log bedtime →',
      // ── Fasting tile ──
      fastStageGlyco: 'Glycogen depletion',
      fastStageKeto: 'Ketosis start',
      fastStageAuto: 'Autophagy',
      fastAutoUnlocked: '✓ Autophagy unlocked',
      fastAutoAt: '✓ Autophagy at 14h',
      fastStageLabel: 'Stage:',
      fastOpenCta: 'Open →',
      // ── Symptoms tile ──
      sympRitual: '30-second ritual',
      sympDailyCheckIn: 'Daily check-in',
      sympCheckCta: 'Check in →',
      // ── 4 Pillars ──
      pillarDeepDive: 'Deep-dive',
      // ── See My Transformation ──
      seeTransformation: '📊 See My Transformation',
      dayLabel: 'Day',
      // ── PatientTrends ──
      trendsTitle: 'Your Progress',
      trendsMood: 'Mood', trendsSleep: 'Sleep', trendsMeals: 'Meals',
      trendsLastDays: 'last',
      // ── BottomSheet subtitles ──
      sheetNutritionSub: 'meals + macros + protocol checks',
      sheetWaterSub: 'Today\'s hydration',
      sheetSleepSub: 'Sleep + Golden Sleep window',
      sheetFastingSub: 'Fasting + 8 metabolic stages',
      sheetOrganSub: '12 organ windows + circadian + Vedic',
      // ── Streak announcement ──
      streakCongrats: (n: number) => `Congratulations! You've reached a ${n}-day learning streak. Keep going with the protocol.`,
    },
    hi: {
      trackBody: 'अपने शरीर को Track करें',
      todaysSnapshot: 'आज का सारांश',
      fourPillars: 'आपके 4 Pillars',
      healFromTheRoot: 'Heal From The Root',
      learn: 'सीखें',
      nutrition: 'पोषण',
      startHealingToday: 'आज से Healing शुरू करें',
      logFirstMealNote: 'पहला भोजन log करें — calories और macros जीवंत हो जाएँगे।',
      tapToBegin: 'शुरू करने के लिए टैप करें →',
      chipTodaysDiet: '🥗 आज का Diet',
      chipBuildPlate: '🍽️ Plate बनाएँ',
      chipWeekChart: '📅 7-दिन का Chart',
      chipGroceryList: '🛒 Grocery List',
      chipDailyLog: '📔 दैनिक Log',
      chipReport: '📤 रिपोर्ट',
      chipLiquids: '💧 तरल',
      chipRecipes: '📚 व्यंजन',
      chipProfile: '👤 प्रोफ़ाइल',
      chipFavorites: '❤️ पसंदीदा',
      viewAll: 'सभी देखें →',
      noRemindersYet: 'अभी कोई reminders नहीं',
      tapToAdd: 'जोड़ने के लिए tap करें',
      tileCalories: 'कैलोरी',
      tilePlate: 'आज की थाली',
      plateVeg: 'सब्ज़ी + सलाद',
      plateProtein: 'प्रोटीन',
      plateMillet: 'Low-GI millet · वैकल्पिक',
      plateGhee: 'घी — ज़रूरी',
      plateGuide: 'थाली कैसे भरें →',
      tileCarbs: 'Carbs',
      tileFat: 'Fat',
      tileProtein: 'Protein',
      tileWater: 'पानी',
      tileSleep: 'नींद',
      tileFasting: 'उपवास',
      tileSymptoms: 'लक्षण',
      pillarFood: 'भोजन',
      pillarWorkouts: 'व्यायाम',
      pillarSleep: 'नींद',
      pillarMind: 'मन',
      pillarFoodDesc: 'क्या heal करता है · क्या नुकसान करता है',
      pillarWorkoutsDesc: 'Movement = दवा',
      pillarSleepDesc: 'Repair window — रात 10 बजे',
      pillarMindDesc: 'Cortisol · तनाव · शांति',
      pillarsTagline: 'भोजन · व्यायाम · नींद · मन — Heal From The Root के 4 आधार',
      // ── Swipe indicator ──
      swipeOf: 'में से', swipeArrow: 'स्वाइप करें →',
      // ── Water tile ──
      waterGlasses: 'गिलास', waterToGoal: 'और चाहिए',
      waterGoalDone: '✓ लक्ष्य पूरा हुआ', waterLogCta: 'Log करें →',
      // ── Sleep tile ──
      sleepSuperpower: 'नींद आपका superpower है',
      sleepTrackDesc: 'आज रात की नींद track करें · देखें कैसे आपकी healing होती है।',
      sleepLastNight: 'कल रात',
      sleepLate: '⚠ रात 11 बजे के बाद सोए',
      sleepGoldenBadge: '✓ Golden window में',
      sleepGoldenLabel: 'Golden window: रात 10 बजे सोएँ',
      sleepGoal: 'लक्ष्य 8 घंटे', sleepLogCta: 'सोने का समय Log करें →',
      // ── Fasting tile ──
      fastStageGlyco: 'Glycogen खर्च हो रहा है',
      fastStageKeto: 'Ketosis शुरू हुई',
      fastStageAuto: 'Autophagy',
      fastAutoUnlocked: '✓ Autophagy शुरू हुई',
      fastAutoAt: '✓ Autophagy 14 घंटे में',
      fastStageLabel: 'Stage:',
      fastOpenCta: 'खोलें →',
      // ── Symptoms tile ──
      sympRitual: '30 सेकंड की आदत',
      sympDailyCheckIn: 'रोज़ाना check-in',
      sympCheckCta: 'Check in करें →',
      // ── 4 Pillars ──
      pillarDeepDive: 'गहराई से जानें',
      // ── See My Transformation ──
      seeTransformation: '📊 मेरा Transformation देखें',
      dayLabel: 'Day',
      // ── PatientTrends ──
      trendsTitle: 'आपकी प्रगति',
      trendsMood: 'मनोदशा', trendsSleep: 'नींद', trendsMeals: 'भोजन',
      trendsLastDays: 'पिछले',
      // ── BottomSheet subtitles ──
      sheetNutritionSub: 'आज का पोषण · meals + macros',
      sheetWaterSub: 'आज का hydration',
      sheetSleepSub: 'नींद + Golden Sleep window',
      sheetFastingSub: 'उपवास + 8 metabolic stages',
      sheetOrganSub: '12 organ windows + circadian + Vedic',
      // ── Streak announcement ──
      streakCongrats: (n: number) => `बधाई! आपकी learning streak ${n} दिन तक पहुँच गई। Protocol में डटे रहें।`,
    },
    te: {
      trackBody: 'మీ శరీరాన్ని Track చేయండి',
      todaysSnapshot: 'ఈరోజు సారాంశం',
      fourPillars: 'మీ 4 Pillars',
      healFromTheRoot: 'Heal From The Root',
      learn: 'నేర్చుకోండి',
      nutrition: 'పోషణ',
      startHealingToday: 'ఈరోజే Healing మొదలుపెట్టండి',
      logFirstMealNote: 'మొదటి భోజనం log చేయండి — calories మరియు macros జీవంగా కనిపిస్తాయి.',
      tapToBegin: 'మొదలుపెట్టడానికి తాకండి →',
      chipTodaysDiet: '🥗 ఈరోజు Diet',
      chipBuildPlate: '🍽️ Plate తయారు చేయండి',
      chipWeekChart: '📅 7-రోజుల Chart',
      chipGroceryList: '🛒 కిరాణా జాబితా',
      chipDailyLog: '📔 రోజువారీ Log',
      chipReport: '📤 నివేదిక',
      chipLiquids: '💧 ద్రవాలు',
      chipRecipes: '📚 వంటకాలు',
      chipProfile: '👤 ప్రొఫైల్',
      chipFavorites: '❤️ ఇష్టమైనవి',
      viewAll: 'అన్నీ చూడండి →',
      noRemindersYet: 'ఇంకా reminders లేవు',
      tapToAdd: 'జోడించడానికి tap చేయండి',
      tileCalories: 'క్యాలరీలు',
      tilePlate: 'ఈరోజు పళ్ళెం',
      plateVeg: 'కూరగాయలు + సలాడ్',
      plateProtein: 'ప్రొటీన్',
      plateMillet: 'Low-GI millet · ఐచ్ఛికం',
      plateGhee: 'నెయ్యి — తప్పనిసరి',
      plateGuide: 'పళ్ళెం ఎలా నింపాలి →',
      tileCarbs: 'Carbs',
      tileFat: 'Fat',
      tileProtein: 'Protein',
      tileWater: 'నీరు',
      tileSleep: 'నిద్ర',
      tileFasting: 'ఉపవాసం',
      tileSymptoms: 'లక్షణాలు',
      pillarFood: 'ఆహారం',
      pillarWorkouts: 'వ్యాయామం',
      pillarSleep: 'నిద్ర',
      pillarMind: 'మనస్సు',
      pillarFoodDesc: 'ఏది heal చేస్తుందో · ఏది హాని చేస్తుందో',
      pillarWorkoutsDesc: 'Movement = మందు',
      pillarSleepDesc: 'Repair window — రాత్రి 10 గంటలకు',
      pillarMindDesc: 'Cortisol · ఒత్తిడి · ప్రశాంతత',
      pillarsTagline: 'ఆహారం · వ్యాయామం · నిద్ర · మనస్సు — Heal From The Root 4 Pillars',
      // ── Swipe indicator ──
      swipeOf: '/', swipeArrow: 'స్వైప్ చేయండి →',
      // ── Water tile ──
      waterGlasses: 'గ్లాసులు', waterToGoal: 'మిగిలాయి',
      waterGoalDone: '✓ లక్ష్యం చేరుకున్నారు', waterLogCta: 'Log చేయండి →',
      // ── Sleep tile ──
      sleepSuperpower: 'నిద్ర మీ superpower',
      sleepTrackDesc: 'ఈ రాత్రి నిద్రను track చేయండి · మీ healing ఎలా జరుగుతుందో చూడండి.',
      sleepLastNight: 'నిన్న రాత్రి',
      sleepLate: '⚠ రాత్రి 11 తర్వాత నిద్రించారు',
      sleepGoldenBadge: '✓ Golden window లో నిద్రించారు',
      sleepGoldenLabel: 'Golden window: రాత్రి 10 గంటలకు నిద్రించండి',
      sleepGoal: 'లక్ష్యం 8 గంటలు', sleepLogCta: 'నిద్ర సమయం Log చేయండి →',
      // ── Fasting tile ──
      fastStageGlyco: 'Glycogen తగ్గుతోంది',
      fastStageKeto: 'Ketosis మొదలైంది',
      fastStageAuto: 'Autophagy',
      fastAutoUnlocked: '✓ Autophagy ప్రారంభమైంది',
      fastAutoAt: '✓ Autophagy 14 గంటలకు',
      fastStageLabel: 'Stage:',
      fastOpenCta: 'తెరవండి →',
      // ── Symptoms tile ──
      sympRitual: '30 సెకన్ల నిత్యకృత్యం',
      sympDailyCheckIn: 'రోజువారీ check-in',
      sympCheckCta: 'Check in చేయండి →',
      // ── 4 Pillars ──
      pillarDeepDive: 'లోతుగా తెలుసుకోండి',
      // ── See My Transformation ──
      seeTransformation: '📊 నా Transformation చూడండి',
      dayLabel: 'రోజు',
      // ── PatientTrends ──
      trendsTitle: 'మీ పురోగతి',
      trendsMood: 'మానసిక స్థితి', trendsSleep: 'నిద్ర', trendsMeals: 'భోజనాలు',
      trendsLastDays: 'గత',
      // ── BottomSheet subtitles ──
      sheetNutritionSub: 'ఈరోజు పోషణ · meals + macros',
      sheetWaterSub: 'ఈరోజు hydration',
      sheetSleepSub: 'నిద్ర + Golden Sleep window',
      sheetFastingSub: 'ఉపవాసం + 8 metabolic stages',
      sheetOrganSub: '12 organ windows + circadian + Vedic',
      // ── Streak announcement ──
      streakCongrats: (n: number) => `అభినందనలు! మీ learning streak ${n} రోజులకు చేరింది. Protocol తో ముందుకు సాగండి.`,
    },
    kn: {
      trackBody: 'ನಿಮ್ಮ ಶರೀರವನ್ನು Track ಮಾಡಿ',
      todaysSnapshot: 'ಇಂದಿನ ಸಾರಾಂಶ',
      fourPillars: 'ನಿಮ್ಮ 4 Pillars',
      healFromTheRoot: 'Heal From The Root',
      learn: 'ಕಲಿಯಿರಿ',
      nutrition: 'ಪೋಷಣೆ',
      startHealingToday: 'ಇಂದೇ Healing ಆರಂಭಿಸಿ',
      logFirstMealNote: 'ಮೊದಲ ಊಟ log ಮಾಡಿ — calories ಮತ್ತು macros ಜೀವಂತ ಆಗುತ್ತವೆ.',
      tapToBegin: 'ಆರಂಭಿಸಲು ಸ್ಪರ್ಶಿಸಿ →',
      chipTodaysDiet: '🥗 ಇಂದಿನ Diet',
      chipBuildPlate: '🍽️ Plate ರೂಪಿಸಿ',
      chipWeekChart: '📅 7-ದಿನಗಳ Chart',
      chipGroceryList: '🛒 ಕಿರಾಣಿ ಪಟ್ಟಿ',
      chipDailyLog: '📔 ದೈನಂದಿನ Log',
      chipReport: '📤 ವರದಿ',
      chipLiquids: '💧 ದ್ರವಗಳು',
      chipRecipes: '📚 ಪಾಕವಿಧಾನಗಳು',
      chipProfile: '👤 ಪ್ರೊಫೈಲ್',
      chipFavorites: '❤️ ಮೆಚ್ಚಿನವು',
      viewAll: 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ →',
      noRemindersYet: 'ಇನ್ನೂ reminders ಇಲ್ಲ',
      tapToAdd: 'ಸೇರಿಸಲು tap ಮಾಡಿ',
      tileCalories: 'ಕ್ಯಾಲರಿಗಳು',
      tilePlate: 'ಇಂದಿನ ತಟ್ಟೆ',
      plateVeg: 'ತರಕಾರಿ + ಸಲಾಡ್',
      plateProtein: 'ಪ್ರೋಟೀನ್',
      plateMillet: 'Low-GI millet · ಐಚ್ಛಿಕ',
      plateGhee: 'ತುಪ್ಪ — ಅತ್ಯಗತ್ಯ',
      plateGuide: 'ತಟ್ಟೆ ಹೇಗೆ ತುಂಬಬೇಕು →',
      tileCarbs: 'Carbs',
      tileFat: 'Fat',
      tileProtein: 'Protein',
      tileWater: 'ನೀರು',
      tileSleep: 'ನಿದ್ರೆ',
      tileFasting: 'ಉಪವಾಸ',
      tileSymptoms: 'ಲಕ್ಷಣಗಳು',
      pillarFood: 'ಆಹಾರ',
      pillarWorkouts: 'ವ್ಯಾಯಾಮ',
      pillarSleep: 'ನಿದ್ರೆ',
      pillarMind: 'ಮನಸ್ಸು',
      pillarFoodDesc: 'ಏನು heal ಮಾಡುತ್ತದೆ · ಏನು ಹಾನಿ ಮಾಡುತ್ತದೆ',
      pillarWorkoutsDesc: 'Movement = ಔಷಧ',
      pillarSleepDesc: 'Repair window — ರಾತ್ರಿ 10 ಗಂಟೆಗೆ',
      pillarMindDesc: 'Cortisol · ಒತ್ತಡ · ಶಾಂತಿ',
      pillarsTagline: 'ಆಹಾರ · ವ್ಯಾಯಾಮ · ನಿದ್ರೆ · ಮನಸ್ಸು — Heal From The Root 4 Pillars',
      // ── Swipe indicator ──
      swipeOf: '/', swipeArrow: 'ಸ್ವೈಪ್ ಮಾಡಿ →',
      // ── Water tile ──
      waterGlasses: 'ಗ್ಲಾಸ್‌ಗಳು', waterToGoal: 'ಉಳಿದಿದೆ',
      waterGoalDone: '✓ ಗುರಿ ತಲುಪಿದೆ', waterLogCta: 'Log ಮಾಡಿ →',
      // ── Sleep tile ──
      sleepSuperpower: 'ನಿದ್ರೆ ನಿಮ್ಮ superpower',
      sleepTrackDesc: 'ಇಂದು ರಾತ್ರಿ ನಿದ್ರೆ track ಮಾಡಿ · ನಿಮ್ಮ healing ಹೇಗೆ ಆಗುತ್ತಿದೆ ನೋಡಿ.',
      sleepLastNight: 'ನಿನ್ನೆ ರಾತ್ರಿ',
      sleepLate: '⚠ ರಾತ್ರಿ 11 ತರುವಾಯ ಮಲಗಿದ್ದೀರಿ',
      sleepGoldenBadge: '✓ Golden window ನಲ್ಲಿ ಮಲಗಿದ್ದೀರಿ',
      sleepGoldenLabel: 'Golden window: ರಾತ್ರಿ 10 ಗಂಟೆಗೆ ಮಲಗಿ',
      sleepGoal: 'ಗುರಿ 8 ತಾಸು', sleepLogCta: 'ಮಲಗುವ ಸಮಯ Log ಮಾಡಿ →',
      // ── Fasting tile ──
      fastStageGlyco: 'Glycogen ಖರ್ಚಾಗುತ್ತಿದೆ',
      fastStageKeto: 'Ketosis ಆರಂಭ',
      fastStageAuto: 'Autophagy',
      fastAutoUnlocked: '✓ Autophagy ಆರಂಭವಾಗಿದೆ',
      fastAutoAt: '✓ Autophagy 14 ಗಂಟೆಗೆ',
      fastStageLabel: 'Stage:',
      fastOpenCta: 'ತೆರೆಯಿರಿ →',
      // ── Symptoms tile ──
      sympRitual: '30 ಸೆಕೆಂಡ್ ದಿನಚರಿ',
      sympDailyCheckIn: 'ದೈನಂದಿನ check-in',
      sympCheckCta: 'Check in ಮಾಡಿ →',
      // ── 4 Pillars ──
      pillarDeepDive: 'ಆಳವಾಗಿ ತಿಳಿಯಿರಿ',
      // ── See My Transformation ──
      seeTransformation: '📊 ನನ್ನ Transformation ನೋಡಿ',
      dayLabel: 'ದಿನ',
      // ── PatientTrends ──
      trendsTitle: 'ನಿಮ್ಮ ಪ್ರಗತಿ',
      trendsMood: 'ಮನಸ್ಥಿತಿ', trendsSleep: 'ನಿದ್ರೆ', trendsMeals: 'ಊಟ',
      trendsLastDays: 'ಕಳೆದ',
      // ── BottomSheet subtitles ──
      sheetNutritionSub: 'ಇಂದಿನ ಪೋಷಣೆ · meals + macros',
      sheetWaterSub: 'ಇಂದಿನ hydration',
      sheetSleepSub: 'ನಿದ್ರೆ + Golden Sleep window',
      sheetFastingSub: 'ಉಪವಾಸ + 8 metabolic stages',
      sheetOrganSub: '12 organ windows + circadian + Vedic',
      // ── Streak announcement ──
      streakCongrats: (n: number) => `ಅಭಿನಂದನೆಗಳು! ನಿಮ್ಮ learning streak ${n} ದಿನಗಳಿಗೆ ತಲುಪಿದೆ. Protocol ನಲ್ಲಿ ಮುಂದುವರಿಯಿರಿ.`,
    },
  } as const)[currentLang];
  const [activePillar, setActivePillar] = useState<Pillar | null>(null);
  const [activeSheet, setActiveSheet] = useState<null | 'water' | 'sleep' | 'fasting' | 'organ' | 'nutrition'>(null);
  const [initialClockMode, setInitialClockMode] = useState<ClockHeroMode>('organs');
  const [pillarsCollapsed, setPillarsCollapsed] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('zoro:dashboard:pillarsCollapsed');
      // Default to collapsed if no value stored (Dr. Srinivas's preference)
      return stored === null ? true : stored === '1';
    } catch {
      return true;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('zoro:dashboard:pillarsCollapsed', pillarsCollapsed ? '1' : '0');
    } catch {}
  }, [pillarsCollapsed]);

  // Today's nutrition
  // Patch R73 (H10): IST/local-aware date key — was filing under UTC date
  const todaysLogs = dailyLogs[toLocalDateString()] || [];
  const totals = todaysLogs.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fats: acc.fats + meal.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );
  const targetCalories = userData.targetCalories
    ? parseFloat(userData.targetCalories)
    : userData.goal === 'lose_weight' ? 1800 : userData.goal === 'gain_muscle' ? 2500 : 2200;
  const calorieProgress = targetCalories > 0 ? (totals.calories / targetCalories) * 100 : 0;

  // Streak
  // Patch R61 (2026-05-27) — Round 36 C8: dual streak surface.
  // learningStreak (was: currentStreak) = any logged day; preserves momentum
  // through slips. perfectStreak = consecutive fully-compliant days; resets
  // on slip. Patient sees BOTH so a slip doesn't feel like total failure.
  const {
    currentStreak: loggingStreak,
    longestStreak,
    perfectStreak,
  } = useStreak(dailyLogs);

  // Patch R61 (2026-05-27) — Round 36 H6 + THE ONE: streak milestone SR
  // announcement. Fires once per milestone (7/14/30/60/90 days). Stored in
  // localStorage so the same milestone doesn't re-announce on every Dashboard
  // mount. Includes Hindi/English copy.
  const [streakAnnouncement, setStreakAnnouncement] = useState('');
  useEffect(() => {
    const milestones = [7, 14, 30, 60, 90];
    const hit = milestones.find(m => loggingStreak === m);
    if (!hit) return;
    const ackKey = `zoro:streak:milestoneAck:${hit}`;
    try {
      if (localStorage.getItem(ackKey) === '1') return;
      localStorage.setItem(ackKey, '1');
    } catch {
      // fail-soft — still announce
    }
    setStreakAnnouncement(D.streakCongrats(hit));
    const t = setTimeout(() => setStreakAnnouncement(''), 8000);
    return () => clearTimeout(t);
  }, [loggingStreak, currentLang]);

  // Upcoming reminders — next 1 most-relevant
  const upcomingReminders = reminders.filter(
    r => !r.completed && r.time > new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  );
  const nextReminder = upcomingReminders[0];

  // Tile data sources
  const { glasses, mineralGlasses, addGlass } = useWaterToday();
  const waterGoal = 8;
  const waterPct = (glasses / waterGoal) * 100;

  const sleep = useSleepLastNight();
  const fasting = useFastingWindow(dailyLogs);
  const organ = useCurrentOrgan();
  const symptoms = useSymptomsToday();

  // Greeting — R102+ (2026-06-02): full 4-lang localization
  const localeForLang: Record<typeof currentLang, string> = {
    en: 'en-US',
    hi: 'hi-IN',
    te: 'te-IN',
    kn: 'kn-IN',
  };
  const today = new Date().toLocaleDateString(localeForLang[currentLang], {
    weekday: 'long', month: 'short', day: 'numeric',
  });
  const firstName = (userData.name || 'friend').trim().split(/\s+/)[0];
  const initials = useMemo(() => (userData.name || '?').trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase() ?? '').join('') || '?', [userData.name]);
  const hour = new Date().getHours();
  const GREETINGS: Record<typeof currentLang, { morning: string; afternoon: string; evening: string }> = {
    en: { morning: 'Good morning',     afternoon: 'Good afternoon',  evening: 'Good evening' },
    hi: { morning: 'शुभ प्रभात',         afternoon: 'नमस्ते',           evening: 'शुभ संध्या' },
    te: { morning: 'శుభోదయం',           afternoon: 'నమస్తే',           evening: 'శుభ సాయంత్రం' },
    kn: { morning: 'ಶುಭೋದಯ',            afternoon: 'ನಮಸ್ಕಾರ',           evening: 'ಶುಭ ಸಂಜೆ' },
  };
  const timeOfDay = hour < 12 ? GREETINGS[currentLang].morning : hour < 17 ? GREETINGS[currentLang].afternoon : GREETINGS[currentLang].evening;
  // Streak unit labels per language
  const STREAK_UNITS: Record<typeof currentLang, { day: string; days: string }> = {
    en: { day: 'day',  days: 'days' },
    hi: { day: 'दिन',   days: 'दिन' },
    te: { day: 'రోజు',  days: 'రోజులు' },
    kn: { day: 'ದಿನ',   days: 'ದಿನಗಳು' },
  };
  const streakUnit = (n: number) => n === 1 ? STREAK_UNITS[currentLang].day : STREAK_UNITS[currentLang].days;

  return (
    /* Patch R35 (2026-05-25) — Visual disturbance fixes after MFP/HealthifyMe
       comparison. Sir's directive: "screen पर letters बहुत छोटे दिखेंगे,
       letters compressed है, MT space ज़्यादा है". Changes:
       1. space-y-4 → space-y-5 (more breathing room between sections)
       2. Greeting heading 22px → 28px (MFP uses ~28px, we were 22px = too small)
       3. Avatar 54px → 56px (MFP uses larger avatars)
       4. Eyebrow date 11px → 12px (was hard to read)
       5. Streak chip text 11px → 13px (was too small) */
    <div className="mx-auto max-w-4xl space-y-6 px-4 pt-3 pb-6">
      {/* ─── Greeting Hero card — Premium gradient design (2026-05-21 Sir's UX) ─── */}
      <div              className="relative rounded-[20px] border border-[#EDE7D9] bg-[#F7F3EC] shadow-[0_2px_8px_rgba(45,90,61,0.08)] p-5 flex items-center gap-4 overflow-hidden">
        {/* Tier 1: no decorative blur glow */}

        {/* Gradient avatar — forest gradient */}
        <div className="relative h-14 w-14 shrink-0 grid place-items-center rounded-full text-white font-bold text-lg sm:text-[22px] shadow-md" style={{ background: 'linear-gradient(135deg, #2D5A3D, #3D7A52)', letterSpacing: '-0.02em' }}>
          {initials}
        </div>

        <div className="relative flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C9963A]">
            ✨ {today.toUpperCase()}
          </p>
          <h1
            className="font-display text-2xl sm:text-[32px] font-bold tracking-tight leading-[1.15] mt-1 text-[#1A3D28]"
          >
            {timeOfDay}, {firstName}
          </h1>
        </div>

        {/* Streak chips removed — were compressing greeting text in long-script languages (KN/TE) */}
      </div>

      {/* ─── Getting Started checklist (first-time users; auto-hides when done) ─── */}
      <GettingStarted navigateTo={navigateTo} />

      {/* ════════════════════════════════════════════════════════════════════
          DASHBOARD ORDER follows FeaturesHub menu order (Sir's strategy 2026-05-11):
          1. 🩺 Track Your Body  → BiologicalClock + Snapshot grid
          2. 🌿 Heal Protocol    → JourneyHero + TodaysAction
          3. 📖 Learn            → Today's Lesson
          4. 🍽️ Nutrition        → TodaysMealHero + diet quick chips
          5. 💪📓🤝 Other         → Quick Actions row
          ──────────────────────────────────────────────────────────────────── */}

      {/* ─── 🩺 TRACK YOUR BODY (premium section header) ─── */}
      {/* Patch R35 (2026-05-25) — Section header eyebrows bumped from
          11px → 13px after MFP comparison showed our labels were
          unreadable at thumb distance. Icon tile also enlarged
          (w-6 h-6 → w-7 h-7) for better visual hierarchy. */}
      <div className="flex items-center gap-2 px-1 pt-1">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #2D5A3D, #3D7A52)' }}>
          <Stethoscope className="h-3.5 w-3.5 text-white" />
        </div>
        <p className="z-section">
          {D.trackBody}
        </p>
      </div>

      {/* Body Clock Slider — 3 clocks (Organs / Vedic / Modern) */}
      <SnapSlider
        ariaLabel="Body Clocks — swipe between Organs, Vedic, and Modern views"
        activeDotColor="bg-[#2D5A3D]"
        ofLabel={D.swipeOf}
        arrowLabel={D.swipeArrow}
        items={[
          <BiologicalClockHero key="organs" navigateTo={navigateTo} mode="organs" onOpen={() => { setInitialClockMode('organs'); setActiveSheet('organ'); }} />,
          <BiologicalClockHero key="vedic"  navigateTo={navigateTo} mode="vedic"  onOpen={() => { setInitialClockMode('vedic');  setActiveSheet('organ'); }} />,
          <BiologicalClockHero key="modern" navigateTo={navigateTo} mode="modern" onOpen={() => { setInitialClockMode('modern'); setActiveSheet('organ'); }} />,
        ]}
      />

      {/* ─── TODAY'S SNAPSHOT — horizontal slider per Cloudy Design HTML ─── */}
      <section>
        {/* Patch R35 (2026-05-25) — Eyebrow typography bump for readability */}
        <div className="flex items-center gap-2 mb-3 px-1">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #C9963A, #2D5A3D)' }}>
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <p className="z-section">
            {D.todaysSnapshot}
          </p>
        </div>
        <SnapSlider
          ariaLabel="Today's Snapshot — swipe horizontally to see each metric"
          activeDotColor="bg-primary"
          ofLabel={D.swipeOf}
          arrowLabel={D.swipeArrow}
          items={(() => {
            const inGoldenWindow = sleep.bedtime && /^([89]|10):/.test(sleep.bedtime);
            const sleptLate = sleep.bedtime && /^(11|12|0[0-3]):/.test(sleep.bedtime);
            const fastingMinutes = Math.floor((fasting.hours - Math.floor(fasting.hours)) * 60);
            const fastingHrs = Math.floor(fasting.hours);
            const SYM_EMOJIS = ['⚡','😴','🌀','🧠','🍰','🦴','😊','✨'];
            return [
            /* ───── Plate (portion-control) tile — replaces Calories. Book protocol:
                    70% non-starchy vegetables/salad · ~30% protein · ≤30% low-GI
                    millet (optional grain) · ghee mandatory. No calorie counting. ───── */
            (
              <button
                key="plate"
                onClick={() => setActiveSheet('nutrition')}
                aria-label={D.tilePlate}
                className="w-full text-left rounded-[20px] shadow-sm p-4 flex flex-col gap-3 transition-all hover:shadow-md min-h-[248px] bg-gradient-to-br from-[#E8F2EB] via-[#F7F3EC] to-[#FDF3DC]"
                style={{ border: '1px solid #F0C96B', borderTop: '3px solid #2D5A3D' }}
              >
                <div className="z-meta font-bold uppercase tracking-[0.08em] flex items-center gap-1.5">
                  <span>🍽️ {D.tilePlate}</span>
                </div>
                <div className="flex items-center gap-3 flex-1">
                  {/* Plate proportions — 70% vegetables (forest) · ~30% protein (gold) */}
                  <div
                    className="shrink-0 rounded-full"
                    style={{
                      width: 88,
                      height: 88,
                    background: 'conic-gradient(#2D5A3D 0% 70%, #C9963A 70% 100%)',
                    boxShadow: 'inset 0 0 0 5px #F7F3EC, 0 1px 5px rgba(45,90,61,0.18)',
                    }}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-2 text-[12.5px] font-semibold text-[#1A3D28]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: '#2D5A3D' }} />
                      <span><strong>70%</strong> · {D.plateVeg}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: '#C9963A' }} />
                      <span><strong>~30%</strong> · {D.plateProtein}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] shrink-0" aria-hidden="true">🌾</span>
                      <span><strong>≤30%</strong> · {D.plateMillet}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] shrink-0" aria-hidden="true">🧈</span>
                      <span>{D.plateGhee}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-auto pt-1 flex items-center justify-end text-[12px] text-muted-foreground font-medium">
                  <span className="font-bold">{D.plateGuide}</span>
                </div>
              </button>
            ),
            /* ───── Water tile — Patch R60: border hex → Tailwind, aria-live on count, + button 30→44px ───── */
            (
              <div
                key="water"
                className="relative w-full rounded-[20px] shadow-sm p-4 flex flex-col gap-2.5 min-h-[248px] bg-[#F7F3EC] border border-[#EDE7D9]"
                style={{ borderTop: '3px solid #2D5A3D' }}
              >
                <button
                  onClick={() => setActiveSheet('water')}
                  aria-label={`Water: ${glasses} of ${waterGoal} glasses`}
                  className="absolute inset-0 w-full h-full text-left z-[1] active:scale-[0.99] transition-transform"
                />
                <div className="relative z-[2] pointer-events-none flex flex-col gap-2.5 h-full">
                  <div className="z-meta font-bold uppercase tracking-[0.08em] flex items-center gap-1.5">
                    <span>💧 {D.tileWater}</span>
                  </div>
                  <div
                    className="text-xl sm:text-[26px] font-bold leading-none tracking-tight text-[#1A3D28]"
                    style={{ letterSpacing: '-0.03em' }}
                    aria-live="polite"
                    aria-atomic="true"
                    aria-label={`${glasses} of ${waterGoal} glasses of water`}
                  >
                    {glasses}
                    <span className="text-[12px] font-medium text-muted-foreground ml-1">/ {waterGoal} {D.waterGlasses}</span>
                  </div>
                  <div className="h-1.5 bg-[#EDE7D9] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.max(2, Math.min(100, waterPct))}%`, backgroundColor: '#2D5A3D' }} />
                  </div>
                  <div className="flex gap-1">
                    {Array.from({ length: waterGoal }).map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 transition-all"
                        style={{
                          height: 18,
                          borderRadius: '4px 4px 7px 7px',
                          backgroundColor: i < glasses ? '#2D5A3D' : '#EDE7D9',
                          border: `1.5px solid ${i < glasses ? '#2D5A3D' : '#EDE7D9'}`,
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-auto pt-1 flex items-center justify-between text-[12px] text-muted-foreground font-medium">
                    <span>{waterGoal - glasses > 0 ? `${waterGoal - glasses} ${D.waterToGoal}` : D.waterGoalDone}</span>
                    <span className="font-bold">{D.waterLogCta}</span>
                  </div>
                </div>
                {/* Inline + button — R60: enlarged 30px → 44px touch target */}
                <button
                  onClick={(e) => { e.stopPropagation(); addGlass(); }}
                  aria-label="Quick add water glass"
                  className="absolute bottom-[34px] right-[8px] z-[3] w-11 h-11 grid place-items-center rounded-full bg-[#2D5A3D] text-white shadow-md hover:bg-[#3D7A52] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2D5A3D]"
                >
                  <span className="text-lg font-bold leading-none">+</span>
                </button>
              </div>
            ),
            /* ───── Sleep tile ───── */
            (
              <button
                key="sleep"
                onClick={() => setActiveSheet('sleep')}
                aria-label={`Sleep: ${sleep.hours !== null ? sleep.hours + ' hours' : 'not logged'}`}
                className="w-full text-left rounded-[20px] shadow-sm p-4 flex flex-col gap-2.5 transition-all hover:shadow-md min-h-[248px] bg-[#F7F3EC] border border-[#EDE7D9]"
                style={{ borderTop: '3px solid #2D5A3D' }}
              >
                <div className="z-meta font-bold uppercase tracking-[0.08em] flex items-center gap-1.5">
                  <span>🌙 {D.tileSleep}</span>
                </div>
                {sleep.hours === null ? (
                  <div className="flex flex-col items-center justify-center text-center gap-2 py-2">
                    <div className="text-2xl sm:text-4xl">🌙</div>
                    <div className="text-[14px] font-bold leading-tight text-[#1A3D28]">
                      {D.sleepSuperpower}
                    </div>
                    <p className="text-[12px] text-[#4A4A4A] leading-snug px-2">
                      {D.sleepTrackDesc}
                    </p>
                  </div>
                ) : (
                  <div className="text-xl sm:text-[26px] font-bold leading-none tracking-tight text-[#1A3D28]" style={{ letterSpacing: '-0.03em' }}>
                    {sleep.hours}h
                    <span className="text-[12px] font-medium text-[#7A7A7A] ml-1">{D.sleepLastNight}</span>
                  </div>
                )}
                <div className="h-1.5 bg-[#EDE7D9] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${sleep.hours !== null ? Math.min(100, (sleep.hours / 8) * 100) : 0}%`, backgroundColor: '#2D5A3D' }} />
                </div>
                {sleptLate ? (
                  <span className="inline-flex items-center gap-1 self-start px-2 py-0.5 rounded-full text-[12px] font-bold" style={{ background: '#FDF3DC', color: '#C9963A' }}>
                    {D.sleepLate}
                  </span>
                ) : inGoldenWindow ? (
                  <span className="inline-flex items-center gap-1 self-start px-2 py-0.5 rounded-full text-[12px] font-bold" style={{ background: '#E8F2EB', color: '#2D5A3D' }}>
                    {D.sleepGoldenBadge}
                  </span>
                ) : null}
                <div className="text-[12px] font-semibold">
                  {D.sleepGoldenLabel}
                </div>
                <div className="mt-auto pt-1 flex items-center justify-between text-[12px] text-muted-foreground font-medium">
                  <span>{D.sleepGoal}</span>
                  <span className="font-bold">{D.sleepLogCta}</span>
                </div>
              </button>
            ),
            /* ───── Fasting tile ───── */
            (
              <button
                key="fast"
                onClick={() => setActiveSheet('fasting')}
                aria-label={`Fasting: ${fastingHrs}h ${fastingMinutes}m`}
                className="w-full text-left rounded-[20px] shadow-sm p-4 flex flex-col gap-2.5 transition-all hover:shadow-md min-h-[248px] bg-[#F7F3EC] border border-[#EDE7D9]"
                style={{ borderTop: '3px solid #2D5A3D' }}
              >
                <div className="z-meta font-bold uppercase tracking-[0.08em] flex items-center gap-1.5">
                  <span>⏱️ {D.tileFasting}</span>
                </div>
                <div className="text-xl sm:text-[26px] font-bold leading-none tracking-tight text-[#1A3D28]" style={{ letterSpacing: '-0.03em' }}>
                  {fastingHrs}h
                  <span className="text-[12px] font-medium text-[#7A7A7A] ml-1">{fastingMinutes}m</span>
                </div>
                <div className="h-1.5 bg-[#EDE7D9] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, (fasting.hours / 16) * 100)}%`, backgroundColor: '#2D5A3D' }} />
                </div>
                {fasting.hours >= 14 ? (
                  <span className="inline-flex items-center gap-1 self-start px-2 py-0.5 rounded-full text-[12px] font-bold" style={{ background: '#E8F2EB', color: '#2D5A3D' }}>
                    {D.fastAutoUnlocked}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 self-start px-2 py-0.5 rounded-full text-[12px] font-bold" style={{ background: '#E8F2EB', color: '#2D5A3D' }}>
                    {D.fastAutoAt}
                  </span>
                )}
                <div className="text-[12px] font-semibold">
                  {D.fastStageLabel} <b style={{ color: '#2D5A3D' }}>{fasting.hours < 12 ? D.fastStageGlyco : fasting.hours < 14 ? D.fastStageKeto : D.fastStageAuto}</b>
                </div>
                <div className="mt-auto pt-1 flex items-center justify-between text-[12px] text-muted-foreground font-medium">
                  <span>Window 16:8</span>
                  <span className="font-bold">{D.fastOpenCta}</span>
                </div>
              </button>
            ),
            /* ───── Symptoms tile ───── */
            (
              <button
                key="sym"
                onClick={() => navigateTo('symptoms')}
                aria-label={`Symptoms: ${symptoms.filled} of ${symptoms.total} checked`}
                className="w-full text-left rounded-[20px] shadow-sm p-4 flex flex-col gap-2.5 transition-all hover:shadow-md min-h-[248px] bg-[#F7F3EC] border border-[#EDE7D9]"
                style={{ borderTop: '3px solid #C9963A' }}
              >
                <div className="z-meta font-bold uppercase tracking-[0.08em] flex items-center gap-1.5">
                  <span>✨ {D.tileSymptoms}</span>
                </div>
                <div className="text-xl sm:text-[26px] font-bold leading-none tracking-tight text-[#1A3D28]" style={{ letterSpacing: '-0.03em' }}>
                  {symptoms.filled}
                  <span className="text-[12px] font-medium text-[#7A7A7A] ml-1">/ {symptoms.total}</span>
                </div>
                <div className="h-1.5 bg-[#EDE7D9] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(symptoms.filled / symptoms.total) * 100}%`, backgroundColor: '#C9963A' }} />
                </div>
                <div className="flex gap-1">
                  {SYM_EMOJIS.map((e, i) => (
                    <span
                      key={i}
                      className="grid place-items-center text-[13px]"
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        background: i < symptoms.filled ? '#fff' : '#F7F3EC',
                        filter: i < symptoms.filled ? undefined : 'grayscale(0.85) opacity(0.5)',
                      }}
                    >
                      {e}
                    </span>
                  ))}
                </div>
                <div className="text-[12px] font-semibold">{D.sympRitual}</div>
                <div className="mt-auto pt-1 flex items-center justify-between text-[12px] text-muted-foreground font-medium">
                  <span>{D.sympDailyCheckIn}</span>
                  <span className="font-bold">{D.sympCheckCta}</span>
                </div>
              </button>
            ),
          ]; })()}
        />
      </section>


      {/* ─── 📈 Your Progress · last 7 days · Sir's mini-trends (Phase 7+) ─── */}
      <PatientTrendsSection />

      {/* ─── 4 Pillars (premium gradient design) ─── */}
      <section>
        <div className="flex items-center gap-2 mb-2 px-1">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #2D5A3D, #C9963A)' }}>
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <p className="z-section">
            {D.fourPillars}
          </p>
        </div>
        <p className="text-xs text-[#7A7A7A] italic px-1 mb-3 -mt-1">
          {D.pillarsTagline}
        </p>
        {/* Premium gradient pillar cards — matches Lesson teaser design language */}
        <SnapSlider
          ariaLabel="4 Pillars — swipe horizontally to see each pillar"
          activeDotColor="bg-[#2D5A3D]"
          ofLabel={D.swipeOf}
          arrowLabel={D.swipeArrow}
          items={[
            { id: 'food' as Pillar, icon: Utensils, label: D.pillarFood, desc: D.pillarFoodDesc, num: '1',
              bg: 'from-[#E8F2EB] via-[#F7F3EC] to-[#FDF3DC]', border: 'border-[#EDE7D9] hover:border-[#2D5A3D]',iconGrad: 'from-[#2D5A3D] to-[#3D7A52]',
              chipBg: 'bg-[#FDF3DC] text-[#C9963A]' },
            { id: 'workouts' as Pillar, icon: Dumbbell, label: D.pillarWorkouts, desc: D.pillarWorkoutsDesc, num: '2',
              bg: 'from-[#FDF3DC] via-[#F7F3EC] to-[#E8F2EB]', border: 'border-[#EDE7D9] hover:border-[#C9963A]',
              iconGrad: 'from-[#C9963A] to-[#F0C96B]', chipBg: 'bg-[#FDF3DC] text-[#C9963A]' },
            { id: 'sleep' as Pillar, icon: Moon, label: D.pillarSleep, desc: D.pillarSleepDesc, num: '3',
              bg: 'from-[#E8F2EB] via-[#F7F3EC] to-[#F7F3EC]', border: 'border-[#EDE7D9] hover:border-[#2D5A3D]',
              iconGrad: 'from-[#2D5A3D] to-[#3D7A52]', chipBg: 'bg-[#FDF3DC] text-[#C9963A]' },
            { id: 'mind' as Pillar, icon: Brain, label: D.pillarMind, desc: D.pillarMindDesc, num: '4',
              bg: 'from-[#FDF3DC] via-[#F7F3EC] to-[#F7F3EC]', border: 'border-[#EDE7D9] hover:border-[#C9963A]',
              iconGrad: 'from-[#C9963A] to-[#F0C96B]', chipBg: 'bg-[#FDF3DC] text-[#C9963A]' },
          ].map((p) => {
            const Icon = p.icon;
            return (
              /* Patch R43 (2026-05-26) — Sir's directive: compact pillar
                 cards + match TodaysMealHero typography pattern.
                 - min-h 180→140px (more compact)
                 - Layout: icon LEFT (44px) + content RIGHT (matches MealHero)
                 - Status chip: text-xs (12px) px-2 py-0.5 (matches MealHero)
                 - Title: 15→16px font-bold (matches MealHero base)
                 - Desc: 12→13px #4A4A4A (DARKER per Sir's "थोड़ा dark भी")
                 - CTA: 11→13px font-bold (matches MealHero CTA) */
              <button
                key={p.id}
                onClick={() => setActivePillar(p.id)}
                className={`group w-full text-left rounded-[20px] border bg-gradient-to-br ${p.bg} ${p.border} p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.99] min-h-[140px]`}
              >
                <div className="flex items-start gap-3">
                  {/* Gradient icon badge */}
                  <div className={`shrink-0 w-11 h-11 rounded-[20px] bg-gradient-to-br ${p.iconGrad} flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5 text-white" strokeWidth={2.2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* Pillar number chip — gold per MasterSpec */}
                    <span className={`inline-block w-fit text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${p.chipBg} mb-1`}>
                      Pillar {p.num}
                    </span>
                    <p className="font-display text-base font-bold text-[#1A3D28] leading-snug">
                      {p.label}
                    </p>
                    <p className="text-[13px] text-[#4A4A4A] mt-0.5 leading-snug">{p.desc}</p>
                    <div className="mt-2 flex items-center gap-1 text-[13px] font-bold text-[#2D5A3D] group-hover:text-[#1A3D28]">
                      {D.pillarDeepDive}
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        />
      </section>

      {/* ─── 🌿 HEAL FROM THE ROOT PROTOCOL (premium header) ─── */}
      <div className="flex items-center gap-2 px-1 pt-1">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #2D5A3D, #3D7A52)' }}>
          <Leaf className="h-3.5 w-3.5 text-white" />
        </div>
        <p className="z-section">
          {D.healFromTheRoot}
        </p>
      </div>
      {/* Patch R61 (2026-05-27) — Round 36 H6 + THE ONE: streak milestone SR */}
      <AriaLiveRegion message={streakAnnouncement} politeness="polite" />
      {/* Patch R61 (2026-05-27) — Round 36 C7: First-Week Guide.
          Renders Days 1-7 only, takes priority over the rest of Heal section.
          Self-dismisses after Day 7 or when patient hits ✕.
          R102+ (2026-06-02) — Sir's directive: also gate on caringModeHold.
          The first-week guide steps a patient through book-protocol meals
          (ash gourd juice, probiotic milk, salad+veg+ghee lunch). A pregnant /
          lactating / advanced-organ patient must not be auto-routed into this
          protocol on an uncleared device. */}
      {shouldShowFirstWeekGuide() && !caringModeHold && (
        <div className="px-1">
          {/* R103+ — pass currentLang (4-lang) instead of legacy hi-only check */}
          <FirstWeekGuide language={currentLang} />
        </div>
      )}
      {/* R102+ — JourneyHero shows 90-day "Heal From The Root" protocol progress
          (Phase 1 Clean / Phase 2 Heal / Phase 3 Maintain). Same Rule 5 gating:
          hide while Caring Mode warm hold is on an uncleared device. */}
      {!caringModeHold && <JourneyHero startDate={userData.startDate} navigateTo={navigateTo} />}
      {/* Patch R58 (2026-05-27) — F1: My Transformation button.
          Visible when streak >= 7 days (enough data to be meaningful).
          Opens BeforeAfterCard for lab comparison + WhatsApp share. */}
      {onOpenBeforeAfter && loggingStreak >= 7 && (
        <div className="mx-4 mb-3">
          <button
            onClick={onOpenBeforeAfter}
            className="w-full flex items-center justify-between bg-[#2D5A3D] text-white text-sm font-bold rounded-[20px] px-4 py-3 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1A3D28] transition-opacity hover:opacity-90"
          >
            <span>{D.seeTransformation}</span>
            <span className="text-[#F0C96B] text-xs">{D.dayLabel} {loggingStreak}</span>
          </button>
        </div>
      )}

      {/* R62 H9 (Round 36) — Caregiver / family share. Indian context: ~60% of
          T2D patients are managed by family (spouse cooks, DIL tracks meds).
          The patient needs an easy way to send today's plan to the family
          WhatsApp group. Available from Day 1 (no streak gate).
          R63 F4.2: read today's diet plan from localStorage so share text
          includes actual meal names instead of a generic summary. */}
      <div className="mx-4 mb-3 flex justify-end">
        <ShareProfileButton
          dailyPlan={(() => {
            // R99-δ (2026-05-30) — Operating Rule 5: while a pregnant / breastfeeding
            // patient is held in Caring Mode, never feed an auto diet into the share
            // text either. Returning undefined makes ShareProfileButton fall back to a
            // generic, plan-free summary so no auto-meal leaks out over WhatsApp.
            if (caringModeHold) return undefined;
            // R63 F4.2: read the current diet plan's first daily entry for richer
            // share text. Stored at 'zoro:currentDietPlan' after generation.
            // Fail-soft: if key missing or parse fails, shareText builds a generic summary.
            try {
              const raw = localStorage.getItem('zoro:currentDietPlan');
              if (raw) {
                const parsed = JSON.parse(raw);
                const dp = parsed?.dailyPlans?.[0];
                if (dp) return dp;
              }
            } catch {
              // fail-soft
            }
            return undefined;
          })()}
          patientName={userData.name}
          language={currentLang}
          compact
        />
      </div>

      {/* R63b — TestimonialsDisplay removed. Patient testimonials and case studies
          live in the book (downloadable via LandingPage's Get the Book CTA).
          App stays focused on functional patient tools. */}
      {/* Patch R58 (2026-05-27) — BP11-Gap11B: Daily well-being check-in.
          Detects patients feeling worse during protocol (die-off vs. adverse event).
          Shows protocol-stop advisory with Dr. Srinivas tel: if 😟 selected. */}
      <WellbeingCheckIn language={currentLang} />
      {/* R102+ (2026-06-02) — Sir's directive after live test: TodaysAction
          hardcodes book-protocol meal windows (Ash Gourd 5-7AM · Protein 7-9AM
          · Liquid Phase 9-12 · Pitta Big Meal "salad + 70% veg + protein +
          nuts + 1 tsp ghee" 12-14 · Post-Lunch Walk 14-16, etc.). This is a
          plan-derived auto-prescription that a pregnant / lactating / advanced-
          organ patient must NOT see on an uncleared device — it would override
          Dr. Srinivas's in-person guidance with a generic schedule. Gate it. */}
      {!caringModeHold && <TodaysAction navigateTo={navigateTo} openSheet={(sheet) => setActiveSheet(sheet)} />}

      {/* ─── 📖 LEARN (premium header) ─── */}
      <div className="flex items-center gap-2 px-1 pt-1">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #2D5A3D, #3D7A52)' }}>
          <BookOpen className="h-3.5 w-3.5 text-white" />
        </div>
        <p className="z-section">
          {D.learn}
        </p>
      </div>
      {/* Morning Briefing removed in Light v1 (no API). Today's lesson card serves the same purpose. */}
      <DailyLessonCard day={Math.max(loggingStreak, 1)} />

      {/* ─── 🍽️ NUTRITION (premium header) ─── */}
      <div className="flex items-center gap-2 px-1 pt-1">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #2D5A3D, #C9963A)' }}>
          <Utensils className="h-3.5 w-3.5 text-white" />
        </div>
        <p className="z-section">
          {D.nutrition}
        </p>
      </div>
      {/* R99-δ (2026-05-30) — Operating Rule 5: the "next meal" hero is an auto diet
          surface, so hide it while Caring Mode holds an uncleared pregnant /
          breastfeeding patient. It returns the instant Dr. Srinivas clears the device. */}
      {!caringModeHold && <TodaysMealHero navigateTo={navigateTo} />}
      {/* Nutrition quick chips — Cloudy Design HTML mirror (.chiprow + .crp). */}
      <div
        className="flex overflow-x-auto hide-scrollbar"
        style={{ gap: 7, padding: '12px 0 4px' }}
      >
        {/* R99-δ: the 4 plan-DERIVED chips (Today's Diet, Build Plate, 7-Day Chart,
            Grocery List) are gated on caringModeHold so a held patient is never routed
            to an auto diet. The logging / educational chips below stay open: Daily Log,
            Report (a log-based summary, not an auto plan), Liquids, Recipes, Profile,
            Favorites — consistent with Sir's "log meals, no auto-targets" decision. */}
        {!caringModeHold && <NutritionChip label={D.chipTodaysDiet} active onClick={() => navigateTo('todays_diet')} />}
        {!caringModeHold && <NutritionChip label={D.chipBuildPlate} onClick={() => navigateTo('plate_builder')} />}
        <NutritionChip label={D.chipDailyLog} onClick={() => navigateTo('daily_log')} />
        {/* Coach Dashboard chip removed (2026-05-21) — doctor-facing feature, not for patient app */}
        <NutritionChip label={D.chipReport} onClick={() => navigateTo('weekly_report')} />
        <NutritionChip label={D.chipLiquids} onClick={() => navigateTo('liquids')} />
        <NutritionChip label={D.chipRecipes} onClick={() => navigateTo('recipe_browser')} />
        <NutritionChip label={D.chipProfile} onClick={() => navigateTo('profile_editor')} />
        {!caringModeHold && <NutritionChip label={D.chipWeekChart} onClick={() => navigateTo('weekly_chart')} />}
        {!caringModeHold && <NutritionChip label={D.chipGroceryList} onClick={() => navigateTo('grocery_list')} />}
        <NutritionChip label={D.chipFavorites} onClick={() => navigateTo('favorites')} />
      </div>

      {/* Removed: 4 Pillars moved up under Track Your Body section (see above) */}

      {/* Quick Actions chip row REMOVED 2026-05-12 (Dr. Srinivas):
          Every chip was a duplicate of Add FAB or Nutrition chips or Dashboard tile.
          Patient now uses Add FAB (customizable favorites) for fast entry. */}

      {/* ─── Next Reminder banner — Cloudy Design HTML mirror (.reminder) ─── */}
      {/* R60: Reminder banner — hex inline styles → Tailwind. h-11 min-height for touch target. */}
      <button
        onClick={() => navigateTo('reminders')}
        className="w-full flex items-center gap-2.5 text-left px-4 py-3.5 rounded-[14px] bg-[#FDF3DC] border border-[#EDE7D9] text-[13px] text-[#1A3D28] font-semibold min-h-[52px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C9963A]"
        aria-label="View reminders"
      >
        <span className="grid place-items-center shrink-0 w-8 h-8 rounded-full bg-[#FDF3DC] text-[#C9963A]">
          <Bell style={{ width: 14, height: 14 }} />
        </span>
        {nextReminder ? (
          <>
            <span className="font-bold">{nextReminder.text}</span>
            <span className="opacity-85 font-semibold">· {formatTime12h(nextReminder.time)}</span>
            <span className="ml-auto text-[11.5px] font-bold text-[#2D5A3D]">{D.viewAll}</span>
          </>
        ) : (
          <>
            <span className="font-bold">{D.noRemindersYet}</span>
            <span className="opacity-85 font-semibold">· {D.tapToAdd}</span>
            <span className="ml-auto text-[11.5px] font-bold text-[#2D5A3D]">{D.viewAll}</span>
          </>
        )}
      </button>

      {/* ─── Bottom Sheets (lazy mounted) ─── */}
      <BottomSheet
        open={activeSheet === 'nutrition'}
        onClose={() => setActiveSheet(null)}
        title={D.nutrition}
        subtitle={D.sheetNutritionSub}
        accentColor="#C9963A"
      >
        <TodaysNutritionSheet
          meals={todaysLogs}
          calorieTarget={Math.round(targetCalories)}
          navigateTo={navigateTo}
        />
      </BottomSheet>

      <BottomSheet
        open={activeSheet === 'water'}
        onClose={() => setActiveSheet(null)}
        title={D.tileWater}
        subtitle={D.sheetWaterSub}
        accentColor="#2D5A3D"
      >
        <WaterTracker language={currentLang} />
      </BottomSheet>

      <BottomSheet
        open={activeSheet === 'sleep'}
        onClose={() => setActiveSheet(null)}
        title={D.tileSleep}
        subtitle={D.sheetSleepSub}
        accentColor="#2D5A3D"
      >
        <SleepTracker />
      </BottomSheet>

      <BottomSheet
        open={activeSheet === 'fasting'}
        onClose={() => setActiveSheet(null)}
        title={D.tileFasting}
        subtitle={D.sheetFastingSub}
        accentColor="#2D5A3D"
      >
        <FastingTracker />
      </BottomSheet>

      <BottomSheet
        open={activeSheet === 'organ'}
        onClose={() => setActiveSheet(null)}
        title={D.trackBody}
        subtitle={D.sheetOrganSub}
        accentColor={organ.color}
      >
        <BiologicalClock initialMode={initialClockMode} />
      </BottomSheet>

      {/* Emergency Quick-Dial removed — top-bar phone button already serves this role.
          Duplicate here made app feel scary/clinical. */}

      {/* Pillar Info Modal */}
      {activePillar && (
        <PillarInfoModal pillar={activePillar} onClose={() => setActivePillar(null)} />
      )}
    </div>
  );
};

// ─── NutritionChip — Cloudy Design HTML mirror (.crp) ───────────────────────
// Patch R60 (2026-05-27): Hex inline styles → Tailwind. h-11 min ensures 44px
// touch target. focus-visible ring added for keyboard navigation.
const NutritionChip: React.FC<{
  label: string;
  active?: boolean;
  onClick: () => void;
}> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={[
      'shrink-0 inline-flex items-center gap-1 px-3.5 py-2.5 rounded-full text-[12.5px] tracking-tight whitespace-nowrap min-h-[44px]',
      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2D5A3D] transition-colors',
      active
        ? 'bg-[#2D5A3D] text-white font-bold border border-[#2D5A3D]'
        : 'bg-[#F7F3EC] text-[#4A4A4A] font-semibold border border-[#EDE7D9] hover:border-[#2D5A3D]',
    ].join(' ')}
  >
    {label}
  </button>
);

// ─── PatientTrendsSection — mini sparklines on Dashboard (Phase 7+) ────────────
const TRENDS_T = {
  en: { title: 'Your Progress', last: 'last', days: 'days', mood: 'Mood', sleep: 'Sleep', meals: 'Meals' },
  hi: { title: 'आपकी प्रगति', last: 'पिछले', days: 'दिन', mood: 'मनोदशा', sleep: 'नींद', meals: 'भोजन' },
  te: { title: 'మీ పురోగతి', last: 'గత', days: 'రోజులు', mood: 'మానసిక స్థితి', sleep: 'నిద్ర', meals: 'భోజనాలు' },
  kn: { title: 'ನಿಮ್ಮ ಪ್ರಗತಿ', last: 'ಕಳೆದ', days: 'ದಿನಗಳು', mood: 'ಮನಸ್ಥಿತಿ', sleep: 'ನಿದ್ರೆ', meals: 'ಊಟ' },
};
const PatientTrendsSection: React.FC = () => {
  const recent = React.useMemo(() => loadRecentLogsImpl(7), []);
  const tLang = (() => {
    const s = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
    return (s === 'hi' || s === 'te' || s === 'kn') ? s : 'en';
  })() as keyof typeof TRENDS_T;
  const T = TRENDS_T[tLang];

  // Sir's UX feedback (2026-05-21): Hide section entirely if no data — empty
  // states with "File 2-3 logs..." feel like the app is incomplete to new users.
  // Section will gracefully appear once user starts logging.
  if (recent.length === 0) {
    return null;
  }

  const sorted = [...recent].sort((a, b) => a.date.localeCompare(b.date));
  const fmt = (d: string) => new Date(d).toLocaleDateString('en-US', { weekday: 'short' });
  const moodData = sorted.map((l) => ({ label: fmt(l.date), value: l.mood }));
  const sleepData = sorted.map((l) => ({ label: fmt(l.date), value: l.sleepHours }));
  const adhData = sorted.map((l) => ({
    label: fmt(l.date),
    value: l.mealsAsPlanned === 'yes' ? 100 : l.mealsAsPlanned === 'partial' ? 50 : 0,
    color: l.mealsAsPlanned === 'yes' ? '#2D5A3D' : l.mealsAsPlanned === 'partial' ? '#C9963A' : '#C0392B',
  }));

  return (
    <section className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-3 mx-1 my-2 shadow-[0_2px_8px_rgba(45,90,61,0.08)]">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">📈</span>
        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">{T.title} · {T.last} {recent.length} {T.days}</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="text-center">
          <p className="text-[12px] font-bold text-[#2D5A3D] uppercase tracking-wide">{T.mood}</p>
          <TrendChart data={moodData} color="#2D5A3D" variant="mini" height={36} showAxes={false} yMin={1} yMax={10} />
        </div>
        <div className="text-center">
          <p className="text-[12px] font-bold text-[#2D5A3D] uppercase tracking-wide">{T.sleep}</p>
          <TrendChart data={sleepData} color="#2D5A3D" variant="mini" height={36} showAxes={false} yMin={0} yMax={12} />
        </div>
        <div className="text-center">
          <p className="text-[12px] font-bold text-[#C9963A] uppercase tracking-wide">{T.meals}</p>
          <TrendChart data={adhData} color="#C9963A" variant="bar" height={36} showAxes={false} yMin={0} yMax={100} />
        </div>
      </div>
    </section>
  );
};

// ─── Helpers ────────────────────────────────────────────────────────────────
function formatHr(h: number): string {
  const hh = h >= 24 ? h - 24 : h;
  const hour = Math.floor(hh);
  return `${hour}:00`;
}

/**
 * R98-E (2026-05-28): React.memo wrap — Finding #5 MEDIUM perf. Parent (App.tsx) re-renders on every tab switch / modal toggle / streak tick. Without memo, this component fully reconciles each time even though props are unchanged. Memo enables shallow-prop bailout. NOTE: callers in App.tsx should ideally pass useCallback-wrapped function props (navigateTo, onChange, onOpenProfile, etc.) for memo to bail out — pure prop-identity is still a net improvement vs no memo even without that.
 */
Dashboard.displayName = 'Dashboard';
export default React.memo(Dashboard);

