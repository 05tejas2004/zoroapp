import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Save } from 'lucide-react';
import type { ActiveTab } from '../App';
import {
  loadTodaysLog,
  saveTodaysLog,
  type AdherenceLevel,
  type CravingsLevel,
  type WorkoutDone,
  type DailyLogEntry,
} from '../utils/dailyLogStorage';
import { loadTodaysPlate } from '../utils/todaysPlateStorage';
import { FOOD_COMPONENTS_LIBRARY } from '../data/foodComponentsLibrary';
import { STARTER_FOODS } from '../data/starterFoods';
import { VIT_C_FRUITS_LIBRARY } from '../data/vitCFruitsLibrary';
import { sumPlateMacros } from '../services/plateMacroEstimator';

// ─────────────────────────────────────────────────────────────────────────────
// DailyLog — Evening 30-second log screen.
// Rule 12 (2026-06-08): Full 4-lang EN/HI/TE/KN lockstep.
// Pure local · no API · deterministic.
// ─────────────────────────────────────────────────────────────────────────────

type DLLang = 'en' | 'hi' | 'te' | 'kn';
function getDLLang(): DLLang {
  const s = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
  return (s === 'hi' || s === 'te' || s === 'kn') ? s : 'en';
}

const DL_T: Record<DLLang, {
  heading: string;
  subtitle: string;
  saved: string;
  save: string;
  // Section titles
  mealsTitle: string; mealsSub: string;
  moodTitle: string;
  sympTitle: string; sympSub: (n: number) => string;
  hydTitle: string; hydSub: string;
  waterLabel: string; sleepLabel: string; bedtimeLabel: string;
  workoutTitle: string; workoutSub: string;
  cravingsTitle: string; cravingsSub: string;
  noteTitle: string; noteSub: string;
  notePlaceholder: string;
  // Buttons
  updateLog: string; saveLog: string;
  // Footer
  footer: string;
  // Mood labels
  moodLow: string; moodMid: string; moodHigh: string;
  // Adherence options
  adhYes: string; adhPartial: string; adhNo: string;
  // Workout options
  wkMorning: string; wkEvening: string; wkBoth: string; wkNone: string;
  // Cravings options
  crvNone: string; crvMild: string; crvStrong: string;
  // Symptom labels
  sympLabels: Record<string, string>;
}> = {
  en: {
    heading: '📔 Today\'s Log',
    subtitle: '30 seconds · Track your daily reflection',
    saved: 'Saved', save: 'Save',
    mealsTitle: '🍽️ Meals as planned?', mealsSub: 'Did you follow today\'s plate?',
    moodTitle: '😊 Mood today',
    sympTitle: '✨ Symptoms today', sympSub: (n) => `${n} of 8 selected`,
    hydTitle: '💧🌙 Hydration + Sleep', hydSub: 'Quick numbers',
    waterLabel: 'Water glasses', sleepLabel: 'Sleep hours', bedtimeLabel: 'Bedtime',
    workoutTitle: '🏋️ Workout done today', workoutSub: 'Pranayama + Yoga + Strength + Walking',
    cravingsTitle: '🍰 Cravings strong today?', cravingsSub: 'Sugar / salt / fried',
    noteTitle: '📝 Personal note for yourself', noteSub: 'Optional · for your own reflection',
    notePlaceholder: 'e.g. felt heavy after lunch · slept late · etc.',
    updateLog: "Update today's log", saveLog: "Save today's log",
    footer: 'Your daily reflections help you spot patterns over time.',
    moodLow: '😞 Low', moodMid: '😐 Mid', moodHigh: '😄 High',
    adhYes: '✅ Yes — followed it', adhPartial: '⚠️ Partial — some swaps', adhNo: '❌ No — different food',
    wkMorning: '🌅 Morning only', wkEvening: '🌇 Evening only', wkBoth: '✅ Both AM + PM', wkNone: '❌ Skipped today',
    crvNone: '😌 None', crvMild: '😬 Mild — manageable', crvStrong: '😩 Strong — gave in',
    sympLabels: {
      energy_low: 'Low energy', sleepy: 'Sleepy / fatigue', dizzy: 'Dizzy / brain fog',
      headache: 'Headache', craving_sweet: 'Sweet craving', joint_pain: 'Joint pain',
      good_mood: 'Good mood', clear_mind: 'Clear mind',
    },
  },
  hi: {
    heading: '📔 आज का Log',
    subtitle: '30 सेकंड · रोज़ाना reflection track करें',
    saved: 'सेव हुआ', save: 'Save करें',
    mealsTitle: '🍽️ Meals plan के अनुसार?', mealsSub: 'क्या आपने आज की थाली follow की?',
    moodTitle: '😊 आज का मूड',
    sympTitle: '✨ आज के लक्षण', sympSub: (n) => `8 में से ${n} चुने`,
    hydTitle: '💧🌙 Hydration + नींद', hydSub: 'जल्दी से numbers',
    waterLabel: 'पानी के गिलास', sleepLabel: 'नींद के घंटे', bedtimeLabel: 'सोने का समय',
    workoutTitle: '🏋️ आज का Workout', workoutSub: 'Pranayama + Yoga + Strength + Walking',
    cravingsTitle: '🍰 आज Cravings तेज़ थी?', cravingsSub: 'चीनी / नमक / तला हुआ',
    noteTitle: '📝 अपने लिए personal note', noteSub: 'वैकल्पिक · अपनी reflection के लिए',
    notePlaceholder: 'जैसे: दोपहर के खाने के बाद भारी लगा · देर से सोया · आदि।',
    updateLog: 'आज का log update करें', saveLog: 'आज का log save करें',
    footer: 'रोज़ की reflection से समय के साथ patterns दिखते हैं।',
    moodLow: '😞 कम', moodMid: '😐 ठीक-ठाक', moodHigh: '😄 अच्छा',
    adhYes: '✅ हाँ — follow किया', adhPartial: '⚠️ आंशिक — कुछ बदलाव', adhNo: '❌ नहीं — अलग खाना',
    wkMorning: '🌅 सिर्फ सुबह', wkEvening: '🌇 सिर्फ शाम', wkBoth: '✅ सुबह + शाम दोनों', wkNone: '❌ आज छोड़ा',
    crvNone: '😌 नहीं', crvMild: '😬 थोड़ी — संभाल लिया', crvStrong: '😩 तेज़ — हार गया',
    sympLabels: {
      energy_low: 'कम ऊर्जा', sleepy: 'नींद / थकान', dizzy: 'चक्कर / brain fog',
      headache: 'सिरदर्द', craving_sweet: 'मिठाई की craving', joint_pain: 'जोड़ों का दर्द',
      good_mood: 'अच्छा मूड', clear_mind: 'मन शांत',
    },
  },
  te: {
    heading: '📔 ఈరోజు Log',
    subtitle: '30 సెకండ్లు · రోజువారీ reflection track చేయండి',
    saved: 'సేవ్ అయింది', save: 'Save చేయండి',
    mealsTitle: '🍽️ Meals plan ప్రకారం?', mealsSub: 'ఈరోజు పళ్ళెం follow చేశారా?',
    moodTitle: '😊 ఈరోజు Mood',
    sympTitle: '✨ ఈరోజు లక్షణాలు', sympSub: (n) => `8 లో ${n} ఎంచుకున్నారు`,
    hydTitle: '💧🌙 Hydration + నిద్ర', hydSub: 'వేగంగా numbers',
    waterLabel: 'నీటి గ్లాసులు', sleepLabel: 'నిద్ర గంటలు', bedtimeLabel: 'నిద్ర సమయం',
    workoutTitle: '🏋️ ఈరోజు Workout', workoutSub: 'Pranayama + Yoga + Strength + Walking',
    cravingsTitle: '🍰 ఈరోజు Cravings తీవ్రంగా ఉందా?', cravingsSub: 'చక్కెర / ఉప్పు / వేయించినవి',
    noteTitle: '📝 మీకు మీరు note', noteSub: 'ఐచ్ఛికం · మీ reflection కోసం',
    notePlaceholder: 'ఉదా: భోజనం తర్వాత భారంగా అనిపించింది · ఆలస్యంగా నిద్రపోయాను · వగైరా.',
    updateLog: 'ఈరోజు log update చేయండి', saveLog: 'ఈరోజు log save చేయండి',
    footer: 'రోజువారీ reflection తో కాలక్రమేణా patterns కనిపిస్తాయి.',
    moodLow: '😞 తక్కువ', moodMid: '😐 సరిగ్గా', moodHigh: '😄 బాగుంది',
    adhYes: '✅ అవును — follow చేశాను', adhPartial: '⚠️ పాక్షికంగా — కొంత మారింది', adhNo: '❌ లేదు — వేరే తిన్నాను',
    wkMorning: '🌅 ఉదయం మాత్రమే', wkEvening: '🌇 సాయంత్రం మాత్రమే', wkBoth: '✅ ఉదయం + సాయంత్రం', wkNone: '❌ ఈరోజు skip చేశాను',
    crvNone: '😌 లేదు', crvMild: '😬 తక్కువ — అదుపులో ఉంచాను', crvStrong: '😩 తీవ్రంగా — తట్టుకోలేకపోయాను',
    sympLabels: {
      energy_low: 'తక్కువ శక్తి', sleepy: 'నిద్ర / అలసట', dizzy: 'తలతిరగడం / brain fog',
      headache: 'తలనొప్పి', craving_sweet: 'తీపి కోరిక', joint_pain: 'కీళ్ళ నొప్పి',
      good_mood: 'మంచి మూడ్', clear_mind: 'మనసు స్పష్టంగా',
    },
  },
  kn: {
    heading: '📔 ಇಂದಿನ Log',
    subtitle: '30 ಸೆಕೆಂಡ್ · ದೈನಂದಿನ reflection track ಮಾಡಿ',
    saved: 'ಸೇವ್ ಆಯಿತು', save: 'Save ಮಾಡಿ',
    mealsTitle: '🍽️ Meals plan ಪ್ರಕಾರ?', mealsSub: 'ಇಂದಿನ ತಟ್ಟೆ follow ಮಾಡಿದ್ದೀರಾ?',
    moodTitle: '😊 ಇಂದಿನ Mood',
    sympTitle: '✨ ಇಂದಿನ ಲಕ್ಷಣಗಳು', sympSub: (n) => `8 ರಲ್ಲಿ ${n} ಆಯ್ಕೆ`,
    hydTitle: '💧🌙 Hydration + ನಿದ್ರೆ', hydSub: 'ವೇಗದ numbers',
    waterLabel: 'ನೀರಿನ ಗ್ಲಾಸ್‌ಗಳು', sleepLabel: 'ನಿದ್ರೆ ಗಂಟೆಗಳು', bedtimeLabel: 'ಮಲಗುವ ಸಮಯ',
    workoutTitle: '🏋️ ಇಂದಿನ Workout', workoutSub: 'Pranayama + Yoga + Strength + Walking',
    cravingsTitle: '🍰 ಇಂದು Cravings ಜಾಸ್ತಿ ಇತ್ತಾ?', cravingsSub: 'ಸಕ್ಕರೆ / ಉಪ್ಪು / ಕರಿದದ್ದು',
    noteTitle: '📝 ನಿಮಗಾಗಿ personal note', noteSub: 'ಐಚ್ಛಿಕ · ನಿಮ್ಮ reflection ಗಾಗಿ',
    notePlaceholder: 'ಉದಾ: ಊಟದ ನಂತರ ಭಾರವಾಗಿ ಅನಿಸಿತು · ತಡವಾಗಿ ಮಲಗಿದೆ · ಇತ್ಯಾದಿ.',
    updateLog: 'ಇಂದಿನ log update ಮಾಡಿ', saveLog: 'ಇಂದಿನ log save ಮಾಡಿ',
    footer: 'ದೈನಂದಿನ reflection ನಿಂದ ಕಾಲಾನಂತರದಲ್ಲಿ patterns ಕಾಣಿಸುತ್ತವೆ.',
    moodLow: '😞 ಕಡಿಮೆ', moodMid: '😐 ಸಾಧಾರಣ', moodHigh: '😄 ಚೆನ್ನಾಗಿದೆ',
    adhYes: '✅ ಹೌದು — follow ಮಾಡಿದೆ', adhPartial: '⚠️ ಭಾಗಶಃ — ಕೆಲವು ಬದಲಾವಣೆ', adhNo: '❌ ಇಲ್ಲ — ವೇರೆ ತಿಂದೆ',
    wkMorning: '🌅 ಬೆಳಗ್ಗೆ ಮಾತ್ರ', wkEvening: '🌇 ಸಂಜೆ ಮಾತ್ರ', wkBoth: '✅ ಬೆಳಗ್ಗೆ + ಸಂಜೆ', wkNone: '❌ ಇಂದು skip ಮಾಡಿದೆ',
    crvNone: '😌 ಇಲ್ಲ', crvMild: '😬 ಸ್ವಲ್ಪ — ಸಂಭಾಳಿಸಿದೆ', crvStrong: '😩 ತೀವ್ರ — ಸೋತೆ',
    sympLabels: {
      energy_low: 'ಕಡಿಮೆ ಶಕ್ತಿ', sleepy: 'ನಿದ್ರೆ / ಆಯಾಸ', dizzy: 'ತಲೆ ತಿರುಗುವಿಕೆ / brain fog',
      headache: 'ತಲೆನೋವು', craving_sweet: 'ಸಿಹಿ ಬೇಕು', joint_pain: 'ಕೀಲು ನೋವು',
      good_mood: 'ಒಳ್ಳೆಯ mood', clear_mind: 'ಮನಸ್ಸು ಸ್ಪಷ್ಟ',
    },
  },
};

const SYMPTOMS = [
  { id: 'energy_low',    emoji: '⚡' },
  { id: 'sleepy',        emoji: '😴' },
  { id: 'dizzy',         emoji: '🌀' },
  { id: 'headache',      emoji: '🧠' },
  { id: 'craving_sweet', emoji: '🍰' },
  { id: 'joint_pain',    emoji: '🦴' },
  { id: 'good_mood',     emoji: '😊' },
  { id: 'clear_mind',    emoji: '✨' },
];

interface DailyLogProps {
  navigateTo: (tab: ActiveTab) => void;
}

const DailyLog: React.FC<DailyLogProps> = ({ navigateTo }) => {
  const lang = getDLLang();
  const T = DL_T[lang];
  const existing = useMemo(() => loadTodaysLog(), []);
  const [mealsAsPlanned, setMealsAsPlanned] = useState<AdherenceLevel>(existing?.mealsAsPlanned ?? 'partial');
  const [mood, setMood] = useState<number>(existing?.mood ?? 7);
  const [symptoms, setSymptoms] = useState<string[]>(existing?.symptoms ?? []);
  const [waterGlasses, setWaterGlasses] = useState<number>(existing?.waterGlasses ?? 6);
  const [sleepHours, setSleepHours] = useState<number>(existing?.sleepHours ?? 7);
  const [bedtime, setBedtime] = useState<string>(existing?.bedtime ?? '22:00');
  const [workoutDone, setWorkoutDone] = useState<WorkoutDone>(existing?.workoutDone ?? 'none');
  const [cravings, setCravings] = useState<CravingsLevel>(existing?.cravings ?? 'none');
  const [noteToCoach, setNoteToCoach] = useState<string>(existing?.noteToCoach ?? '');
  const [savedFeedback, setSavedFeedback] = useState(false);

  const toggleSymptom = (id: string) => {
    setSymptoms((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  const handleSave = () => {
    const plate = loadTodaysPlate();
    const allFoods = [...FOOD_COMPONENTS_LIBRARY, ...STARTER_FOODS, ...VIT_C_FRUITS_LIBRARY];
    const find = (id?: string) => id ? allFoods.find((r) => r.id === id) : undefined;
    const consumed = [
      find(plate.lunch.saladId), find(plate.lunch.cookedVegId), find(plate.lunch.proteinId), find(plate.lunch.grainId),
      find(plate.dinner.saladId), find(plate.dinner.cookedVegId), find(plate.dinner.proteinId), find(plate.dinner.vitCFruitId),
    ];
    const macros = sumPlateMacros(consumed, { addCookingFat: consumed.some((r) => !!r) });
    const entry: Omit<DailyLogEntry, 'date' | 'savedAt'> = {
      mealsAsPlanned, mood, symptoms, waterGlasses, sleepHours, bedtime, workoutDone, cravings, noteToCoach,
      plateSnapshot: plate, macrosConsumed: macros,
    };
    saveTodaysLog(entry);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="mx-auto max-w-3xl pb-6 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-3 px-1 pt-2 pb-1">
        <button
          onClick={() => navigateTo('home')}
          className="h-10 w-10 grid place-items-center rounded-full bg-[#F7F3EC] border border-[#EDE7D9]"
        >
          <ArrowLeft className="h-5 w-5 text-[#2D5A3D]" />
        </button>
        <div className="flex-1">
          <h1 className="font-display text-xl font-bold leading-tight" style={{ color: '#1A1A1A' }}>
            {T.heading}
          </h1>
          <p className="text-[12px] text-[#7A9A82] mt-0.5">{T.subtitle}</p>
        </div>
        <button
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold text-white"
          style={{ background: '#2D5A3D' }}
        >
          {savedFeedback ? <><Check className="h-3.5 w-3.5" /> {T.saved}</> : <><Save className="h-3.5 w-3.5" /> {T.save}</>}
        </button>
      </div>

      {/* Meals adherence */}
      <Section title={T.mealsTitle} sub={T.mealsSub}>
        <RadioRow
          options={[
            { value: 'yes',     label: T.adhYes },
            { value: 'partial', label: T.adhPartial },
            { value: 'no',      label: T.adhNo },
          ]}
          value={mealsAsPlanned}
          onChange={(v) => setMealsAsPlanned(v as AdherenceLevel)}
        />
      </Section>

      {/* Mood */}
      <Section title={T.moodTitle} sub={`${mood} / 10`}>
        <label htmlFor="daily-mood-range" className="sr-only">{T.moodTitle}</label>
        <input
          id="daily-mood-range" name="mood" type="range" min={1} max={10} value={mood}
          onChange={(e) => setMood(parseInt(e.target.value, 10))}
          className="w-full"
        />
        <div className="flex justify-between text-[12px] text-[#7A9A82] mt-0.5 px-1">
          <span>{T.moodLow}</span><span>{T.moodMid}</span><span>{T.moodHigh}</span>
        </div>
      </Section>

      {/* Symptoms */}
      <Section title={T.sympTitle} sub={T.sympSub(symptoms.length)}>
        <div className="grid grid-cols-4 gap-1.5">
          {SYMPTOMS.map((s) => {
            const active = symptoms.includes(s.id);
            return (
              <button
                key={s.id}
                onClick={() => toggleSymptom(s.id)}
                className="p-2 rounded-lg border text-[12px] font-semibold transition-all active:scale-95"
                style={{
                  background: active ? '#2D5A3D' : '#fff',
                  color: active ? '#fff' : '#1A1A1A',
                  borderColor: active ? '#2D5A3D' : '#EDE7D9',
                }}
              >
                <span className="text-lg block" aria-hidden>{s.emoji}</span>
                <span className="block mt-0.5">{T.sympLabels[s.id]}</span>
              </button>
            );
          })}
        </div>
      </Section>

      {/* Water + Sleep + Bedtime */}
      <Section title={T.hydTitle} sub={T.hydSub}>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="daily-water-glasses" className="text-[12px] font-bold text-[#2D5A3D] uppercase tracking-wide">{T.waterLabel}</label>
            <input id="daily-water-glasses" name="waterGlasses" type="number" min={0} max={20} value={waterGlasses}
              onChange={(e) => setWaterGlasses(parseInt(e.target.value, 10) || 0)}
              className="w-full px-2 py-1.5 mt-1 rounded-lg border border-[#EDE7D9] text-sm" />
          </div>
          <div>
            <label htmlFor="daily-sleep-hours" className="text-[12px] font-bold text-[#2D5A3D] uppercase tracking-wide">{T.sleepLabel}</label>
            <input id="daily-sleep-hours" name="sleepHours" type="number" step={0.5} min={0} max={14} value={sleepHours}
              onChange={(e) => setSleepHours(parseFloat(e.target.value) || 0)}
              className="w-full px-2 py-1.5 mt-1 rounded-lg border border-[#EDE7D9] text-sm" />
          </div>
          <div>
            <label htmlFor="daily-bedtime" className="text-[12px] font-bold text-[#2D5A3D] uppercase tracking-wide">{T.bedtimeLabel}</label>
            <input id="daily-bedtime" name="bedtime" type="time" value={bedtime}
              onChange={(e) => setBedtime(e.target.value)}
              className="w-full px-2 py-1.5 mt-1 rounded-lg border border-[#EDE7D9] text-sm" />
          </div>
        </div>
      </Section>

      {/* Workout */}
      <Section title={T.workoutTitle} sub={T.workoutSub}>
        <RadioRow
          options={[
            { value: 'morning', label: T.wkMorning },
            { value: 'evening', label: T.wkEvening },
            { value: 'both',    label: T.wkBoth },
            { value: 'none',    label: T.wkNone },
          ]}
          value={workoutDone}
          onChange={(v) => setWorkoutDone(v as WorkoutDone)}
        />
      </Section>

      {/* Cravings */}
      <Section title={T.cravingsTitle} sub={T.cravingsSub}>
        <RadioRow
          options={[
            { value: 'none',   label: T.crvNone },
            { value: 'mild',   label: T.crvMild },
            { value: 'strong', label: T.crvStrong },
          ]}
          value={cravings}
          onChange={(v) => setCravings(v as CravingsLevel)}
        />
      </Section>

      {/* Note */}
      <Section title={T.noteTitle} sub={T.noteSub}>
        <label htmlFor="daily-note" className="sr-only">{T.noteTitle}</label>
        <textarea
          id="daily-note" name="noteToCoach" value={noteToCoach}
          onChange={(e) => setNoteToCoach(e.target.value)}
          placeholder={T.notePlaceholder} rows={3}
          className="w-full px-3 py-2 rounded-lg border border-[#EDE7D9] text-sm resize-none"
        />
      </Section>

      <div className="px-1">
        <button
          onClick={handleSave}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[20px] text-sm font-bold text-white"
          style={{ background: '#2D5A3D' }}
        >
          <Save className="h-4 w-4" />
          {existing ? T.updateLog : T.saveLog}
        </button>
      </div>

      <p className="text-center text-[12px] text-[#7A9A82] italic px-4">{T.footer}</p>
    </div>
  );
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const Section: React.FC<{ title: string; sub: string; children: React.ReactNode }> = ({ title, sub, children }) => (
  <section className="mx-1 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3">
    <div className="flex items-baseline justify-between mb-2">
      <h2 className="text-sm font-bold text-[#1A3D28]">{title}</h2>
      <span className="text-[12px] text-[#7A9A82]">{sub}</span>
    </div>
    {children}
  </section>
);

const RadioRow: React.FC<{
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}> = ({ options, value, onChange }) => (
  <div className="flex flex-wrap gap-1.5">
    {options.map((opt) => {
      const active = opt.value === value;
      return (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all active:scale-95"
          style={{
            background: active ? '#2D5A3D' : '#fff',
            color: active ? '#fff' : '#1A1A1A',
            borderColor: active ? '#2D5A3D' : '#EDE7D9',
          }}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
);

export default DailyLog;
