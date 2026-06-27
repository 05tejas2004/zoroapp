import React, { useState, useMemo } from 'react';
import {
  Search, Sparkles, Activity, HeartPulse, Brain, FileText, Stethoscope, Camera, Bookmark,
  CalendarDays, BookOpen, Droplet, Users, Trophy, Crown, Shield, Utensils, ChefHat, Mic,
  Image as ImageIcon, ScanLine, Dumbbell, PenLine, Bell, MessageCircle, Flame, Clock,
  Pill,
  LucideIcon,
} from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { useAppContext } from './AppContext';
import type { ActiveTab } from '../App';

// ─────────────────────────────────────────────────────────────────────────────
// FeaturesHub — Single screen where the patient can discover ALL features of
// the app, organized by category. Solves the "hidden behind sub-tabs" problem.
// Searchable. Bilingual. Tap any tile to navigate.
// Rule 12 — 4-language lockstep: en/hi/te/kn all filled in same batch.
// ─────────────────────────────────────────────────────────────────────────────

type FH_Lang = 'en' | 'hi' | 'te' | 'kn';

interface FeatureItem {
  emoji: string;
  icon: LucideIcon;
  name: { en: string; hi: string; te: string; kn: string };
  description: { en: string; hi: string; te: string; kn: string };
  tab: ActiveTab;
  tint: string; // Tailwind tint class
  accentColor: string; // hex for icon color
}

interface Category {
  id: string;
  title: { en: string; hi: string; te: string; kn: string };
  emoji: string;
  features: FeatureItem[];
}

// Static UI strings
const FH_T: Record<FH_Lang, {
  allFeatures: string; tagline: string; searchPlaceholder: (n: number) => string;
  noMatch: (q: string) => string; bottomHint: string; fontClass: string;
}> = {
  en: {
    allFeatures: 'All Features',
    tagline: 'Everything you need to heal from the root',
    searchPlaceholder: (n) => `Search all ${n} features`,
    noMatch: (q) => `No features match "${q}". Try a different word.`,
    bottomHint: 'ⓘ Long-press the + button at the bottom anytime to come back here.',
    fontClass: '',
  },
  hi: {
    allFeatures: 'All Features · सभी विकल्प',
    tagline: 'हर सुविधा एक जगह — Everything you need to heal from the root',
    searchPlaceholder: (n) => `Search all ${n} features · सुविधा खोजें`,
    noMatch: (q) => `"${q}" से मेल खाती कोई सुविधा नहीं. दूसरा शब्द आज़माएँ.`,
    bottomHint: 'ⓘ नीचे + बटन को long-press करें — यहाँ वापस आने के लिए.',
    fontClass: 'font-hindi',
  },
  te: {
    allFeatures: 'All Features · అన్ని వికల్పాలు',
    tagline: 'మూలం నుండి నయమవ్వడానికి అవసరమైన ప్రతిదీ',
    searchPlaceholder: (n) => `${n} features search చేయండి`,
    noMatch: (q) => `"${q}" కి సరిపడే feature లేదు. వేరే పదం try చేయండి.`,
    bottomHint: 'ⓘ నీచ + బటన్ long-press చేయండి — ఇక్కడికి తిరిగి రావడానికి.',
    fontClass: 'font-telugu',
  },
  kn: {
    allFeatures: 'All Features · ಎಲ್ಲ ವಿಕಲ್ಪಗಳು',
    tagline: 'ಮೂಲದಿಂದ ನಿರಾಮಯಕ್ಕಾಗಿ ಬೇಕಾದ ಎಲ್ಲವೂ',
    searchPlaceholder: (n) => `${n} features search ಮಾಡಿ`,
    noMatch: (q) => `"${q}" ಗೆ ಹೊಂದುವ feature ಇಲ್ಲ. ಬೇರೆ ಪದ try ಮಾಡಿ.`,
    bottomHint: 'ⓘ ಕೆಳಗೆ + ಬಟನ್ long-press ಮಾಡಿ — ಇಲ್ಲಿಗೆ ಮರಳಲು.',
    fontClass: 'font-kannada',
  },
};

const CATEGORIES: Category[] = [
  {
    id: 'tracking',
    emoji: '🩺',
    title: {
      en: 'Track Your Body',
      hi: 'शरीर की निगरानी',
      te: 'శరీరాన్ని పర్యవేక్షించండి',
      kn: 'ದೇಹ ಪರ್ಯವೇಕ್ಷಣೆ',
    },
    features: [
      {
        emoji: '🩸', icon: Activity,
        name: { en: 'Vitals', hi: 'महत्वपूर्ण आँकड़े', te: 'ముఖ్యమైన గణాంకాలు', kn: 'ಮಹತ್ವದ ಮಾಹಿತಿ' },
        description: { en: 'Blood sugar, BP, weight, lab values', hi: 'Blood sugar, BP, वज़न, lab values', te: 'Blood sugar, BP, బరువు, lab values', kn: 'Blood sugar, BP, ತೂಕ, lab values' },
        tab: 'monitor', tint: 'tint-lavender', accentColor: '#2D5A3D',
      },
      {
        emoji: '✨', icon: HeartPulse,
        name: { en: 'Symptoms', hi: 'लक्षण', te: 'లక్షణాలు', kn: 'ಲಕ್ಷಣಗಳು' },
        description: { en: '8 daily symptoms, 14-day trend heatmap', hi: '8 दैनिक लक्षण, 14-दिन trend', te: '8 దైనంద లక్షణాలు, 14-రోజు trend', kn: '8 ದೈನಂದಿನ ಲಕ್ಷಣಗಳು, 14-ದಿನ trend' },
        tab: 'symptoms', tint: 'tint-rose', accentColor: '#C9963A',
      },
      {
        emoji: '🍰', icon: Brain,
        name: { en: 'Cravings Logger', hi: 'Cravings लॉग', te: 'Cravings లాగ్', kn: 'Cravings ಲಾಗ್' },
        description: { en: 'Pattern detection, book-aligned alternatives', hi: 'Pattern पहचान, book-aligned विकल्प', te: 'Pattern గుర్తింపు, book-aligned ప్రత్యామ్నాయాలు', kn: 'Pattern ಗುರುತಿಸುವಿಕೆ, book-aligned ಪರ್ಯಾಯಗಳು' },
        tab: 'cravings', tint: 'tint-coral', accentColor: '#C9963A',
      },
      {
        emoji: '📋', icon: FileText,
        name: { en: 'Reports & Protocol', hi: 'Reports + Protocol', te: 'Reports + Protocol', kn: 'Reports + Protocol' },
        description: { en: 'Generate 30-day reversal from lab values', hi: 'Lab values से 30-दिन reversal protocol', te: 'Lab values నుండి 30-రోజుల reversal protocol', kn: 'Lab values ನಿಂದ 30-ದಿನದ reversal protocol' },
        tab: 'medical_receipts', tint: 'tint-amber', accentColor: '#A87A2E',
      },
      {
        emoji: '👨‍⚕️', icon: Stethoscope,
        name: { en: 'Doctor PDF', hi: 'Doctor Report PDF', te: 'Doctor Report PDF', kn: 'Doctor Report PDF' },
        description: { en: 'Shareable progress report for your physician', hi: 'डॉक्टर के लिए share करने योग्य report', te: 'డాక్టర్ కోసం share చేయగల report', kn: 'ವೈದ್ಯರಿಗೆ share ಮಾಡಬಹುದಾದ report' },
        tab: 'doctor_report', tint: 'tint-sky', accentColor: '#2D5A3D',
      },
      {
        emoji: '📷', icon: Camera,
        name: { en: 'Progress Photos', hi: 'Progress Photos', te: 'Progress Photos', kn: 'Progress Photos' },
        description: { en: 'Weekly photos, side-by-side compare', hi: 'हफ़्तावार photos, साथ-साथ compare', te: 'వారపు photos, పక్కపక్కన compare', kn: 'ವಾರದ photos, ಅಕ್ಕಪಕ್ಕ compare' },
        tab: 'progress', tint: 'tint-mint', accentColor: '#3D7A52',
      },
      {
        emoji: '🗂️', icon: Bookmark,
        name: { en: 'Saved Plans', hi: 'Saved Plans', te: 'Save చేసిన Plans', kn: 'Save ಮಾಡಿದ Plans' },
        description: { en: 'Your saved diet plans archive', hi: 'आपके save किए हुए diet plans', te: 'Save చేసిన diet plans archive', kn: 'Save ಮಾಡಿದ diet plans' },
        tab: 'saved_plans', tint: 'tint-emerald', accentColor: '#2D5A3D',
      },
    ],
  },
  {
    id: 'protocol',
    emoji: '🌿',
    title: {
      en: 'Heal From The Root Protocol',
      hi: 'मूल से Healing Protocol',
      te: 'మూలం నుండి Healing Protocol',
      kn: 'ಮೂಲದಿಂದ Healing Protocol',
    },
    features: [
      {
        emoji: '📅', icon: CalendarDays,
        name: { en: '90-Day Journey', hi: '90-दिन यात्रा', te: '90-రోజుల ప్రయాణం', kn: '90-ದಿನಗಳ ಪ್ರಯಾಣ' },
        description: { en: 'Visual calendar — Phase 1 Clean → Phase 3 Maintain', hi: 'Visual calendar — Phase 1 से 3', te: 'Visual calendar — Phase 1 నుండి 3', kn: 'Visual calendar — Phase 1 ರಿಂದ 3' },
        tab: 'journey', tint: 'tint-emerald', accentColor: '#2D5A3D',
      },
      {
        emoji: '💧', icon: Droplet,
        name: { en: 'Cleanses Education', hi: 'Cleanse शिक्षा', te: 'Cleanse విద్య', kn: 'Cleanse ಶಿಕ್ಷಣ' },
        description: { en: 'Supervised liver/kidney cleanse info', hi: 'निगरानी में liver/kidney cleanse जानकारी', te: 'Liver/kidney cleanse సమాచారం', kn: 'Liver/kidney cleanse ಮಾಹಿತಿ' },
        tab: 'cleanse_education', tint: 'tint-sky', accentColor: '#2D5A3D',
      },
    ],
  },
  {
    id: 'learn',
    emoji: '📖',
    title: { en: 'Learn', hi: 'सीखें', te: 'నేర్చుకోండి', kn: 'ಕಲಿಯಿರಿ' },
    features: [
      {
        emoji: '📚', icon: BookOpen,
        name: { en: 'Daily Lessons', hi: 'दैनिक पाठ', te: 'దైనందిన పాఠాలు', kn: 'ದೈನಂದಿನ ಪಾಠಗಳು' },
        description: { en: '50 myth-vs-reality lessons + 8 deep topics', hi: '50 myth-reality + 8 गहरे विषय', te: '50 myth-reality + 8 లోతైన విషయాలు', kn: '50 myth-reality + 8 ಆಳವಾದ ವಿಷಯಗಳು' },
        tab: 'lessons', tint: 'tint-sepia', accentColor: '#1A1A1A',
      },
      // Sir's directive (2026-05-21 Cat B): Local FAQ Search replaces AI Coach.
      {
        emoji: '🔍', icon: MessageCircle,
        name: { en: 'Ask Anything', hi: 'सवाल पूछें', te: 'ఏదైనా అడగండి', kn: 'ಏನಾದರೂ ಕೇಳಿ' },
        description: { en: 'Search 50 research lessons by keyword · instant answers', hi: '50 शोध पाठ खोजें · तुरंत जवाब', te: '50 research పాఠాలు search · తక్షణ జవాబులు', kn: '50 research ಪಾಠಗಳು search · ತಕ್ಷಣ ಉತ್ತರಗಳು' },
        tab: 'ai_health_coach', tint: 'tint-lavender', accentColor: '#2D5A3D',
      },
      {
        emoji: '🔬', icon: BookOpen,
        name: { en: 'Citation Library', hi: 'संदर्भ पुस्तकालय', te: 'Citation Library', kn: 'Citation Library' },
        description: { en: 'NEW · Searchable peer-reviewed citations · PubMed links', hi: 'NEW · खोजने योग्य research citations', te: 'NEW · Research citations searchable · PubMed links', kn: 'NEW · Research citations searchable' },
        tab: 'citation_library', tint: 'tint-sepia', accentColor: '#1A1A1A',
      },
    ],
  },
  {
    id: 'nutrition',
    emoji: '🍽️',
    title: { en: 'Nutrition', hi: 'पोषण', te: 'పోషణ', kn: 'ಪೋಷಣೆ' },
    features: [
      {
        emoji: '🥗', icon: Utensils,
        name: { en: 'Diet Plan Generator', hi: 'Diet Plan बनाएँ', te: 'Diet Plan రూపొందించండి', kn: 'Diet Plan ರೂಪಿಸಿ' },
        description: { en: '7-day plan from book protocol (no API needed)', hi: 'Book protocol से 7-दिन plan', te: 'Book protocol నుండి 7-రోజుల plan', kn: 'Book protocol ನಿಂದ 7-ದಿನದ plan' },
        tab: 'planner', tint: 'tint-amber', accentColor: '#A87A2E',
      },
      {
        emoji: '⇄', icon: Utensils,
        name: { en: "Today's Diet (Swap Demo)", hi: 'आज का diet — Swap', te: 'ఈరోజు Diet — Swap', kn: 'ಇಂದಿನ Diet — Swap' },
        description: { en: 'NEW · 3 meals with one-tap swap option', hi: 'NEW · 3 meal, एक-tap swap', te: 'NEW · 3 meals, ఒక్క tap swap', kn: 'NEW · 3 meals, ಒಂದು tap swap' },
        tab: 'todays_diet', tint: 'tint-emerald', accentColor: '#3D7A52',
      },
      {
        emoji: '📅', icon: Utensils,
        name: { en: '7-Day Weekly Chart', hi: 'साप्ताहिक चार्ट', te: 'వారపు Chart', kn: 'ವಾರದ Chart' },
        description: { en: 'NEW · 21 meals · Mix Mode rotating cuisines · Print-ready', hi: 'NEW · 21 meal · Mix Mode · Print-ready', te: 'NEW · 21 meals · Mix Mode · Print-ready', kn: 'NEW · 21 meals · Mix Mode · Print-ready' },
        tab: 'weekly_chart', tint: 'tint-violet', accentColor: '#3D7A52',
      },
      {
        emoji: '🛒', icon: Utensils,
        name: { en: '7-Day Grocery List', hi: 'साप्ताहिक खरीदारी', te: 'వారపు కిరాణా', kn: 'ವಾರದ ಕಿರಾಣಿ' },
        description: { en: 'NEW · Auto-derived from Weekly Chart · Tick & Print', hi: 'NEW · Weekly Chart से auto · Tick और Print', te: 'NEW · Weekly Chart నుండి auto · Tick మరియు Print', kn: 'NEW · Weekly Chart ನಿಂದ auto · Tick ಮತ್ತು Print' },
        tab: 'grocery_list', tint: 'tint-emerald', accentColor: '#2D5A3D',
      },
      {
        emoji: '❤️', icon: Utensils,
        name: { en: 'Favorite Recipes', hi: 'पसंदीदा व्यंजन', te: 'ఇష్టమైన వంటకాలు', kn: 'ಮೆಚ್ಚಿನ ಪಾಕವಿಧಾನಗಳು' },
        description: { en: 'NEW · Bookmarked recipes for quick access', hi: 'NEW · Bookmark किए हुए व्यंजन', te: 'NEW · Bookmark చేసిన recipes', kn: 'NEW · Bookmark ಮಾಡಿದ recipes' },
        tab: 'favorites', tint: 'tint-rose', accentColor: '#C9963A',
      },
      {
        emoji: '🍵', icon: ChefHat,
        name: { en: 'Recipes Library', hi: 'Recipes', te: 'Recipes', kn: 'Recipes' },
        description: { en: '65 recipes — Probiotic Milk, Green Kashay, juices', hi: '65 recipes — Probiotic Milk, Kashay, juices', te: '65 recipes — Probiotic Milk, Kashay, juices', kn: '65 recipes — Probiotic Milk, Kashay, juices' },
        tab: 'recipes', tint: 'tint-emerald', accentColor: '#2D5A3D',
      },
      {
        emoji: '📝', icon: PenLine,
        name: { en: 'Log Meal', hi: 'भोजन Log', te: 'భోజనం Log చేయండి', kn: 'ಊಟ Log ಮಾಡಿ' },
        description: { en: 'Voice / photo / barcode / text — 4 ways', hi: 'आवाज़ / photo / barcode / text — 4 तरीक़े', te: 'Voice / photo / barcode / text — 4 పద్ధతులు', kn: 'Voice / photo / barcode / text — 4 ರೀತಿಗಳು' },
        tab: 'logger', tint: 'tint-amber', accentColor: '#A87A2E',
      },
      {
        emoji: '💊', icon: Pill,
        name: { en: 'Supplement Advisor', hi: 'पूरक सलाह', te: 'Supplement సలహా', kn: 'Supplement ಸಲಹೆ' },
        description: { en: 'Personalized prescription from labs + conditions · Amazon Buy buttons', hi: 'आपकी reports के अनुसार supplements + खरीदने का link', te: 'Reports + conditions ఆధారంగా personalized supplements', kn: 'Reports + conditions ಆಧಾರದ personalized supplements' },
        tab: 'supplement_advisor', tint: 'tint-amber', accentColor: '#A87A2E',
      },
      {
        emoji: '🧪', icon: Pill,
        name: { en: 'Lab Report Intake', hi: 'रिपोर्ट विश्लेषण', te: 'Report విశ్లేషణ', kn: 'Report ವಿಶ್ಲೇಷಣೆ' },
        description: { en: 'Upload PDF/photo · OCR auto-extracts 25 lab values · drag & drop', hi: 'रिपोर्ट upload करें — automatic values निकलते हैं', te: 'PDF/photo upload · 25 lab values auto extract', kn: 'PDF/photo upload · 25 lab values auto extract' },
        tab: 'lab_intake', tint: 'tint-sky', accentColor: '#2D5A3D',
      },
      {
        emoji: '📏', icon: Activity,
        name: { en: 'Body Measurements', hi: 'शरीर के माप', te: 'శరీర కొలతలు', kn: 'ದೇಹ ಅಳತೆಗಳು' },
        description: { en: 'NEW · Track weight, waist, hip, neck, arms, thighs · weekly trends', hi: 'NEW · weight, कमर, hip, गले, बाहें ट्रैक करें', te: 'NEW · బరువు, నడుము, hip, గళ్ళు track', kn: 'NEW · ತೂಕ, ಸೊಂಟ, hip, ಕತ್ತು track' },
        tab: 'body_measurements', tint: 'tint-amber', accentColor: '#A87A2E',
      },
    ],
  },
  {
    id: 'move',
    emoji: '💪',
    title: { en: 'Move', hi: 'गति', te: 'కదలండి', kn: 'ಚಲಿಸಿ' },
    features: [
      {
        emoji: '🏃', icon: Dumbbell,
        name: { en: 'Exercise Tracker', hi: 'Exercise tracking', te: 'Exercise Tracker', kn: 'Exercise Tracker' },
        description: { en: 'MET-table calorie calculator + workout log (no AI needed)', hi: 'MET formula से calorie · कसरत लॉग', te: 'MET formula calorie · workout log', kn: 'MET formula calorie · workout log' },
        tab: 'exercise', tint: 'tint-sky', accentColor: '#2D5A3D',
      },
      {
        emoji: '🏋️', icon: Dumbbell,
        name: { en: 'Workout Library', hi: 'व्यायाम पुस्तकालय', te: 'Workout Library', kn: 'Workout Library' },
        description: { en: 'NEW · 10+ ready-to-follow templates · Pranayama, Yoga, Strength, Walking', hi: 'NEW · तैयार workouts · प्राणायाम, योग, ताक़त', te: 'NEW · తయారు workouts · Pranayama, Yoga, బలం', kn: 'NEW · ತಯಾರು workouts · Pranayama, Yoga, ಶಕ್ತಿ' },
        tab: 'workout_library', tint: 'tint-emerald', accentColor: '#3D7A52',
      },
      {
        emoji: '👟', icon: Dumbbell,
        name: { en: 'Steps & Habit Streaks', hi: 'कदम + आदत', te: 'అడుగులు + అలవాటు', kn: 'ಹೆಜ್ಜೆಗಳು + ಅಭ್ಯಾಸ' },
        description: { en: 'NEW · 10k steps daily tracker · 30-day heatmap · streak counter', hi: 'NEW · रोज़ 10,000 कदम · 30-दिन heatmap', te: 'NEW · రోజూ 10,000 అడుగులు · 30-రోజుల heatmap', kn: 'NEW · ರೋಜು 10,000 ಹೆಜ್ಜೆ · 30-ದಿನದ heatmap' },
        tab: 'step_habit_tracker', tint: 'tint-emerald', accentColor: '#2D5A3D',
      },
      {
        emoji: '🔔', icon: Bell,
        name: { en: 'Reminders', hi: 'याद-दिलाने', te: 'రిమైండర్లు', kn: 'ರಿಮೈಂಡರ್‌ಗಳು' },
        description: { en: '11 book protocol templates, one-tap add', hi: '11 book protocol templates', te: '11 book protocol templates, ఒక్క tap లో add', kn: '11 book protocol templates, ಒಂದು tap ಸೇರಿಸಿ' },
        tab: 'reminders', tint: 'tint-sky', accentColor: '#2D5A3D',
      },
    ],
  },
  {
    id: 'journal',
    emoji: '📓',
    title: { en: 'Reflect', hi: 'चिंतन', te: 'ఆలోచించండి', kn: 'ಪ್ರತಿಫಲಿಸಿ' },
    features: [
      {
        emoji: '✍️', icon: PenLine,
        name: { en: 'Journal', hi: 'Daily Journal', te: 'Daily Journal', kn: 'Daily Journal' },
        description: { en: 'Mood, sleep, weight, notes', hi: 'मनोदशा, नींद, वज़न, notes', te: 'Mood, నిద్ర, బరువు, notes', kn: 'Mood, ನಿದ್ರೆ, ತೂಕ, notes' },
        tab: 'journal', tint: 'tint-lavender', accentColor: '#2D5A3D',
      },
      {
        emoji: '😊', icon: PenLine,
        name: { en: 'Mood Calendar', hi: 'मनोदशा कैलेंडर', te: 'Mood Calendar', kn: 'Mood Calendar' },
        description: { en: 'NEW · 30-day mood heatmap · energy tracking · pattern detection', hi: 'NEW · 30-दिन मनोदशा · ऊर्जा ट्रैकिंग', te: 'NEW · 30-రోజుల mood · శక్తి tracking', kn: 'NEW · 30-ದಿನದ mood · ಶಕ್ತಿ tracking' },
        tab: 'mood_calendar', tint: 'tint-rose', accentColor: '#C9963A',
      },
      // Sir's directive (2026-05-21): Voice + Text Notes removed from patient app
      // — it's a doctor-facing feature (consultation notes per patient).
      // Moves to future Doctor Admin Panel build.
    ],
  },
  {
    id: 'coach',
    emoji: '👨‍👩‍👧',
    title: { en: 'Family', hi: 'परिवार', te: 'కుటుంబం', kn: 'ಕುಟುಂಬ' },
    features: [
      {
        emoji: '👨‍👩‍👧', icon: Users,
        name: { en: 'Family Mode', hi: 'Family Mode', te: 'Family Mode', kn: 'Family Mode' },
        description: { en: 'One kitchen, two plates — adapt for non-patient family', hi: 'एक रसोई, दो plates — परिवार के लिए adapt', te: 'ఒక వంటింట్లో, రెండు plates — కుటుంబానికి adapt', kn: 'ಒಂದು ಅಡಿಗೆಮನೆ, ಎರಡು plates — ಕುಟುಂಬಕ್ಕೆ adapt' },
        tab: 'family_mode', tint: 'tint-emerald', accentColor: '#2D5A3D',
      },
      // Sir's directive (2026-05-21): AI Health Coach, Multi-Patient Profiles,
      // Appointment Calendar, and Prescription PDF removed.
    ],
  },
  {
    id: 'achievements',
    emoji: '🏆',
    title: { en: 'Achievements', hi: 'उपलब्धियाँ', te: 'సాధనలు', kn: 'ಸಾಧನೆಗಳು' },
    features: [
      {
        emoji: '🏆', icon: Trophy,
        name: { en: 'Motivation Hub', hi: 'प्रेरणा', te: 'ప్రేరణ', kn: 'ಪ್ರೇರಣೆ' },
        description: { en: 'Streak · badges · weekly challenges — एक जगह', hi: 'Streak · बैज · चुनौतियाँ', te: 'Streak · badges · వారపు challenges', kn: 'Streak · badges · ವಾರದ challenges' },
        tab: 'challenges', tint: 'tint-amber', accentColor: '#A87A2E',
      },
    ],
  },
  {
    id: 'account',
    emoji: '⚙️',
    title: { en: 'Account', hi: 'खाता', te: 'ఖాతా', kn: 'ಖಾತೆ' },
    features: [
      {
        emoji: '👑', icon: Crown,
        name: { en: 'Subscription', hi: 'Subscription', te: 'Subscription', kn: 'Subscription' },
        description: { en: 'Plan benefits and upgrade options', hi: 'Plan के लाभ और upgrade', te: 'Plan ప్రయోజనాలు మరియు upgrade', kn: 'Plan ಪ್ರಯೋಜನಗಳು ಮತ್ತು upgrade' },
        tab: 'subscription', tint: 'tint-amber', accentColor: '#A87A2E',
      },
      {
        emoji: '🛡️', icon: Shield,
        name: { en: 'Privacy & Data', hi: 'गोपनीयता + Data', te: 'Privacy + Data', kn: 'Privacy + Data' },
        description: { en: 'DPDPA consents, export, delete account', hi: 'DPDPA consents, export, delete', te: 'DPDPA consents, export, delete', kn: 'DPDPA consents, export, delete' },
        tab: 'privacy', tint: 'tint-sky', accentColor: '#2D5A3D',
      },
      {
        emoji: '💾', icon: Shield,
        name: { en: 'Export & Backup', hi: 'निर्यात + बैकअप', te: 'Export + Backup', kn: 'Export + Backup' },
        description: { en: 'NEW · CSV export · encrypted backup · restore', hi: 'NEW · CSV निर्यात · encrypted बैकअप', te: 'NEW · CSV export · encrypted backup', kn: 'NEW · CSV export · encrypted backup' },
        tab: 'export_backup', tint: 'tint-emerald', accentColor: '#3D7A52',
      },
    ],
  },
];

interface FeaturesHubProps {
  navigateTo: (tab: ActiveTab) => void;
}

const FeaturesHub: React.FC<FeaturesHubProps> = ({ navigateTo }) => {
  const { userData } = useAppContext();
  const [search, setSearch] = useState('');

  const lang: FH_Lang = (() => {
    const s = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
    return (s === 'hi' || s === 'te' || s === 'kn') ? s : 'en';
  })();
  const t = FH_T[lang];

  // Tabs that are AI-only — mark with Pro v2 badge so user knows they're locked in Light v1.
  // Sir's directive (2026-05-21 Cat B): 'ai_health_coach' route now serves LocalFAQSearch
  // (local search, no AI). Removed from Pro v2 lock list.
  const PRO_V2_TABS = new Set<string>([]);

  const firstName = (userData.name || 'friend').trim().split(/\s+/)[0];
  const initials = (userData.name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('') || '?';

  // Filter categories by search query — search EN + current lang name/description
  const filteredCategories = useMemo<Category[]>(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES
      .map((cat) => ({
        ...cat,
        features: cat.features.filter(
          (f) =>
            f.name.en.toLowerCase().includes(q) ||
            f.name[lang]?.toLowerCase().includes(q) ||
            f.description.en.toLowerCase().includes(q) ||
            f.description[lang]?.toLowerCase().includes(q),
        ),
      }))
      .filter((cat) => cat.features.length > 0);
  }, [search, lang]);

  const totalFeatures = CATEGORIES.reduce((sum, c) => sum + c.features.length, 0);
  const matchedCount = filteredCategories.reduce((sum, c) => sum + c.features.length, 0);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* ✨ Top profile + healing-window banner */}
      <Card className="bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC] border-[#EDE7D9] overflow-hidden relative">
        <div className="absolute -top-10 -right-6 w-48 h-48 rounded-full bg-gradient-to-br from-[#C8E0CE]/30 to-[#FDF3DC]/20 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-5 pb-5">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#E8F2EB] to-[#1A3D28] text-white font-bold flex items-center justify-center shadow-md text-sm shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#2D5A3D]" />
                <p className={`text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28] ${t.fontClass}`}>
                  {t.allFeatures}
                </p>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                Welcome, {firstName}
              </h1>
              <p className={`text-xs text-[#2D5A3D] italic ${t.fontClass}`}>
                {t.tagline}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search bar */}
      <Card className="bg-[#F7F3EC] border-[#EDE7D9]">
        <CardContent className="pt-3 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A9A82]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder(totalFeatures)}
              className="ui-input w-full pl-9 text-sm"
            />
            {search && (
              <p className="text-[12px] text-[#7A9A82] mt-1.5">
                {matchedCount} match{matchedCount === 1 ? '' : 'es'}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Categories + feature tiles */}
      {filteredCategories.length === 0 ? (
        <Card>
          <CardContent className="pt-6 pb-6 text-center">
            <p className={`text-sm text-[#7A9A82] ${t.fontClass}`}>
              {t.noMatch(search)}
            </p>
          </CardContent>
        </Card>
      ) : (
        filteredCategories.map((cat) => (
          <section key={cat.id} className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <span className="text-base">{cat.emoji}</span>
              <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
                {cat.title.en}
              </h2>
              {lang !== 'en' && (
                <span className={`text-[12px] text-[#7A9A82] italic ${t.fontClass}`}>· {cat.title[lang]}</span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {cat.features.map((f, i) => (
                <FeatureTile
                  key={`${cat.id}-${i}`}
                  feature={f}
                  lang={lang}
                  fontClass={t.fontClass}
                  isProV2={PRO_V2_TABS.has(f.tab)}
                  onClick={() => navigateTo(f.tab)}
                />
              ))}
            </div>
          </section>
        ))
      )}

      {/* Hint at bottom */}
      <Card className="bg-[#F7F3EC] border-[#EDE7D9]">
        <CardContent className="pt-3 pb-3 text-center">
          <p className={`text-[12px] text-[#7A9A82] italic ${t.fontClass}`}>
            {t.bottomHint}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

// ─── FeatureTile ────────────────────────────────────────────────────────────
// Sir's UX (2026-05-21): Premium gradient design matching rest of dashboard.
const FeatureTile: React.FC<{
  feature: FeatureItem;
  onClick: () => void;
  lang: FH_Lang;
  fontClass: string;
  isProV2: boolean;
}> = ({ feature, onClick, lang, fontClass, isProV2 }) => {
  const Icon = feature.icon;

  const accentToGradient = (color: string) => {
    const variants: Array<{ bg: string; iconGrad: string; border: string }> = [
      { bg: 'from-[#E8F2EB] via-[#F7F3EC] to-[#FDF3DC]', iconGrad: 'from-[#2D5A3D] to-[#1A3D28]', border: 'border-[#E8F2EB] hover:border-[#C8E0CE]' },
      { bg: 'from-[#FDF3DC] via-[#F7F3EC] to-[#E8F2EB]', iconGrad: 'from-[#C9963A] to-[#A07830]', border: 'border-[#FDF3DC] hover:border-[#C9963A]' },
      { bg: 'from-[#E8F2EB] via-[#F7F3EC] to-[#E8F2EB]/50', iconGrad: 'from-[#1A3D28] to-[#2D5A3D]', border: 'border-[#E8F2EB] hover:border-[#C8E0CE]' },
    ];
    let h = 0;
    for (let i = 0; i < color.length; i++) h = (h + color.charCodeAt(i)) % variants.length;
    return variants[h];
  };
  const theme = accentToGradient(feature.accentColor);

  return (
    <button
      onClick={onClick}
      className={`group relative overflow-hidden rounded-[20px] border ${theme.border} bg-gradient-to-br ${theme.bg} p-3 text-left transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98]`}
      aria-label={feature.name.en}
    >
      {/* Decorative emoji background */}
      <span
        className="absolute -top-3 -right-2 text-3xl sm:text-5xl opacity-10 select-none pointer-events-none transition-transform duration-300 group-hover:scale-110 group-hover:opacity-20"
        aria-hidden
      >
        {feature.emoji}
      </span>

      {/* Pro v2 lock badge — shown for AI-only features in Light v1 */}
      {isProV2 && (
        <span className="absolute top-2 right-2 z-10 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#2D5A3D] text-white text-[8px] font-bold tracking-wide shadow-sm">
          🔒 PRO V2
        </span>
      )}

      <div className="relative">
        {/* Premium gradient icon badge */}
        <div className={`h-10 w-10 rounded-[20px] bg-gradient-to-br ${theme.iconGrad} flex items-center justify-center shadow-sm mb-2 group-hover:scale-105 transition-transform`}>
          <Icon className="h-5 w-5 text-white" strokeWidth={2.2} />
        </div>
        <p className="text-xs font-bold text-[#1A3D28] leading-tight truncate">{feature.name.en}</p>
        {lang !== 'en' && feature.name[lang] !== feature.name.en && (
          <p className={`text-[12px] text-[#7A9A82] italic truncate ${fontClass}`}>{feature.name[lang]}</p>
        )}
        <p className="text-[12px] text-[#2D5A3D] mt-1 line-clamp-2 leading-snug">
          {feature.description.en}
        </p>
        {lang !== 'en' && feature.description[lang] !== feature.description.en && (
          <p className={`text-[11px] text-[#7A9A82] mt-0.5 line-clamp-2 leading-snug italic ${fontClass}`}>
            {feature.description[lang]}
          </p>
        )}
      </div>
    </button>
  );
};

export default FeaturesHub;
