import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Dumbbell, Calculator, Clock, Flame, BookOpen, ChevronRight, X, AlertTriangle } from 'lucide-react';
import type { SpeechRecognition } from '../types';
import { useAppContext } from './AppContext';
import { WORKOUT_ROUTINES, type WorkoutRoutine } from '../data/workoutRoutines';
import { parseExercise } from '../services/exerciseParser';

interface ExerciseLoggerProps {}

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _elLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _elLang === 'te';
const isKannadaUser = _elLang === 'kn';


const EstimatedCaloriesCard: React.FC<{ calories: number; minutes: number; activity: string }> = ({ calories, minutes, activity }) => (
  <div className="mt-6 bg-[#E8F2EB] dark:bg-emerald-900/30 border border-[#E8F2EB] dark:border-emerald-700/50 p-6 rounded-[20px] animate-fade-in">
    <div className="text-center">
      <div className="text-sm text-[#7A9A82] dark:text-slate-500">Estimated Calories Burned</div>
      <div className="text-2xl sm:text-4xl font-bold text-[#2D5A3D] dark:text-emerald-300 my-2">{calories} <span className="text-xl sm:text-2xl font-semibold">kcal</span></div>
      <div className="text-lg font-semibold text-[#1A3D28] dark:text-slate-100">{activity}</div>
      <div className="text-xs text-[#7A9A82] mt-1">{minutes} min · MET-based local estimate</div>
    </div>
    <p className="text-[#2D5A3D] dark:text-slate-300 mt-4 text-center max-w-xl mx-auto text-xs italic">
      MET-table formula from the 2024 Compendium of Physical Activities. Awareness, not precision.
    </p>
    <style>{`
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .animate-fade-in {
        animation: fade-in 0.5s ease-out forwards;
      }
    `}</style>
  </div>
);

const sampleExercises = [
  "Ran 30 minutes",
  "60 minutes weightlifting",
  "45 minute yoga session",
  "Cycled for 40 minutes",
];

type ExerciseTab = 'routines' | 'estimate';

const ExerciseLogger: React.FC<ExerciseLoggerProps> = () => {
  const { userData, unitSystem } = useAppContext();
  const [activeTab, setActiveTab] = useState<ExerciseTab>('routines');
  const [openRoutine, setOpenRoutine] = useState<WorkoutRoutine | null>(null);
  const [description, setDescription] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [localEstimate, setLocalEstimate] = useState<{ calories: number; minutes: number; activity: string } | null>(null);
  // Patch R9+ EX-C2 fix (2026-05-24): track when weight was silently defaulted
  // so we can warn the user instead of hiding the inaccuracy.
  const [weightDefaulted, setWeightDefaulted] = useState(false);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  
  const isSpeechRecognitionSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const handleToggleRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    
    let finalTranscript = description ? description.trim() + ' ' : '';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onend = () => {
      setIsRecording(false);
      recognitionRef.current = null;
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript.trim() + '. ';
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setDescription(finalTranscript + interimTranscript);
    };
    
    recognition.start();
  };
  
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    // Normalise weight to kg
    // userData.weight is stored as string (see types.ts), so parseFloat is needed
    const rawWeightStr = userData?.weight ?? '';
    const rawWeightNum = parseFloat(rawWeightStr);
    const hasValidRawWeight = !isNaN(rawWeightNum) && rawWeightNum > 0;
    const rawWeight = hasValidRawWeight ? rawWeightNum : 70;
    let weightKg = unitSystem === 'imperial' ? rawWeight * 0.453592 : rawWeight;

    // Deep-audit Patch Round 2 fix #2 (2026-05-24): clinical-plausibility guard.
    // If converted weight is outside 30-250 kg range, fall back to 70kg default
    // (likely cause: unit-system toggle mismatch where weight stored in kg but
    // unitSystem is imperial → 70 × 0.453 = 31.7 kg, halving calories).
    // Patch R9+ EX-C2 fix (2026-05-24): now ALSO track if we had to default,
    // so we can warn the user instead of silently giving wrong calorie counts.
    let didDefault = !hasValidRawWeight;
    if (weightKg < 30 || weightKg > 250) {
      weightKg = 70;
      didDefault = true;
    }
    setWeightDefaulted(didDefault);

    const estimate = parseExercise(description, weightKg);

    // Deep-audit Patch Round 2 fix #5 (2026-05-24): Hindi label rendering.
    // Previously always used `a.label.en` even for Hindi users — रामकिशन saw
    // "Yoga (Moderate)" instead of "योग". Now respects isHindiUser.
    const labelFor = (a: { label: { en: string; hi: string } }): string =>
      isHindiUser ? a.label.hi : a.label.en;

    if (estimate.activities.length === 0) {
      setLocalEstimate(null);
    } else if (estimate.activities.length === 1) {
      const a = estimate.activities[0];
      setLocalEstimate({
        calories: estimate.totalCalories,
        minutes: estimate.totalMinutes,
        activity: labelFor(a),
      });
    } else {
      // Compound activity — show combined
      setLocalEstimate({
        calories: estimate.totalCalories,
        minutes: estimate.totalMinutes,
        activity: estimate.activities.map(labelFor).join(' + '),
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* ─── Healing-window banner ─── */}
      <div className="tint-sky rounded-[20px] border border-[#EDE7D9] p-5 md:p-6 relative overflow-hidden">
        <div className="absolute -top-8 -right-6 w-32 h-32 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-2xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <Dumbbell className="h-3.5 w-3.5 text-[#2D5A3D]" />
            <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
              Movement Tracker{isHindiUser ? ' · व्यायाम' : isTeluguUser ? ' · వ్యాయామం' : isKannadaUser ? ' · ವ್ಯಾಯಾಮ' : ''}
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#2D5A3D] via-[#3D7A52] to-[#1A3D28] bg-clip-text text-transparent">
            Move Like Your Body Needs It
          </h2>
          <p className="text-xs text-foreground/75 italic mt-2 mb-1">
            Book-aligned routines + MET-formula calorie estimation
          </p>
          <p className="text-[12px] text-foreground/60">
            Daily movement is non-negotiable. Even 15 minutes counts.
          </p>
        </div>
      </div>

      {/* ─── Tabs: Routines / Calorie Estimate ─── */}
      <div className="flex gap-2 bg-[#EDE7D9] p-1 rounded-[20px]">
        <button
          onClick={() => setActiveTab('routines')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'routines'
              ? 'bg-[#F7F3EC] text-[#2D5A3D] shadow-sm'
              : 'text-[#2D5A3D] hover:bg-white/60'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Routines{isHindiUser ? ' · दिनचर्या' : isTeluguUser ? ' · దినచర్య' : isKannadaUser ? ' · ದಿನಚರಿ' : ''}
        </button>
        <button
          onClick={() => setActiveTab('estimate')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'estimate'
              ? 'bg-[#F7F3EC] text-[#2D5A3D] shadow-sm'
              : 'text-[#2D5A3D] hover:bg-white/60'
          }`}
        >
          <Calculator className="h-3.5 w-3.5" />
          Calorie Estimate{isHindiUser ? ' · अनुमान' : isTeluguUser ? ' · అంచనా' : isKannadaUser ? ' · ಅಂದಾಜು' : ''}
        </button>
      </div>

      {/* ─── ROUTINES TAB ─── */}
      {activeTab === 'routines' && (() => {
        // Pick the best-fit routine for current hour (book-clock aligned)
        const hour = new Date().getHours();
        const bestFitId =
          hour >= 5 && hour < 8  ? 'morning_lung'   :   // 5-7 AM
          hour >= 11 && hour < 13 ? 'core_strength' :   // 11 AM-1 PM
          hour >= 13 && hour < 15 ? 'post_lunch'    :   // 1:30 PM
          hour >= 17 && hour < 19 ? 'evening_yoga'  :   // 6-7 PM
          hour >= 19              ? 'tridoshic'     :   // any time, esp. before sleep
                                    'walk';
        const recommended = WORKOUT_ROUTINES.find(r => r.id === bestFitId) ?? WORKOUT_ROUTINES[0];
        const others = WORKOUT_ROUTINES.filter(r => r.id !== recommended.id);
        return (
          <div className="space-y-3">
            {/* Now-window highlight */}
            <div className="rounded-[20px] bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC] border-2 border-[#C8E0CE] p-2.5 space-y-2">
              <div className="flex items-center gap-1.5 px-1">
                <span className="text-xs" aria-hidden>⏰</span>
                <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
                  Best for right now{isHindiUser ? ' · अभी सबसे उपयुक्त' : isTeluguUser ? ' · ఇప్పుడు అత్యంత తగినది' : isKannadaUser ? ' · ಈಗ ಸೂಕ್ತವಾದದ್ದು' : ''}
                </p>
                <span className="ml-auto text-[12px] text-[#7A9A82] font-mono">
                  {new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <WorkoutRoutineCard routine={recommended} onOpen={() => setOpenRoutine(recommended)} />
            </div>
            <div className="flex items-center justify-between px-1 pt-2">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                Other Book-Aligned Routines ({others.length})
              </p>
              <p className="text-[12px] text-[#7A9A82] italic">tap any for details</p>
            </div>
            <div className="space-y-2.5">
              {others.map(routine => (
                <WorkoutRoutineCard
                  key={routine.id}
                  routine={routine}
                  onOpen={() => setOpenRoutine(routine)}
                />
              ))}
            </div>
          </div>
        );
      })()}

      {/* ─── ESTIMATE TAB ─── */}
      {activeTab === 'estimate' && (
        <div className="tint-sky rounded-[20px] border border-[#EDE7D9] p-5 md:p-6 relative overflow-hidden">

      <form onSubmit={handleSubmit} className="space-y-4 mt-6 relative">
        <div>
          <label htmlFor="exercise-description" className="sr-only">Exercise Description</label>
          <div className="relative">
            <textarea
              id="exercise-description"
              name="description"
              rows={4}
              className={`ui-input block w-full ${isSpeechRecognitionSupported ? 'pr-12' : ''}`}
              placeholder="e.g., 'Ran 30 minutes' or 'Yoga 45 min' — include duration"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {isSpeechRecognitionSupported && (
              <button
                type="button"
                onClick={handleToggleRecording}
                aria-label={isRecording ? 'Stop recording' : 'Start voice input'}
                className={`absolute top-3 right-2 p-2 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#2D5A3D] ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-[#EDE7D9] text-[#2D5A3D] hover:bg-[#EDE7D9] dark:bg-slate-800/50 dark:hover:bg-slate-700/80'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm5 8a1 1 0 10-2 0v1.586l-.293-.293a1 1 0 10-1.414 1.414l2 2a1 1 0 001.414 0l2-2a1 1 0 00-1.414-1.414L12 13.586V12z" clipRule="evenodd" />
                  <path d="M10 18a5 5 0 005-5h-2a3 3 0 11-6 0H5a5 5 0 005 5z" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {sampleExercises.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setDescription(sample)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#EDE7D9] text-[#2D5A3D] rounded-full hover:bg-[#EDE7D9] transition-colors dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
            >
              {sample}
            </button>
          ))}
        </div>
        
        <div className="pt-4 border-t border-[#EDE7D9] dark:border-slate-700 flex flex-col sm:flex-row items-center justify-end gap-4">
          <button
            type="submit"
            disabled={!description.trim()}
            className="ui-button-primary w-full sm:w-auto"
          >
            Estimate Calories
          </button>
        </div>
      </form>

      {/* Patch R9+ EX-C2 fix (2026-05-24): warn when weight defaulted to 70kg.
          Previously silent → wrong calorie counts for ರಾಜು (80kg) etc.
          Now user sees they need to set body weight in profile for accuracy. */}
      {localEstimate && weightDefaulted && (
        <div className="mt-4 bg-[#FDF3DC] dark:bg-amber-900/20 border-l-4 border-[#C9963A] p-3 rounded-r-lg flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-[#C9963A] dark:text-[#C9963A] shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-[12px] font-semibold text-[#C9963A] dark:text-amber-100">
              {isHindiUser
                ? '⚠️ वज़न नहीं मिला — डिफ़ॉल्ट 70 kg लिया है. सही calorie count के लिए Profile में अपना वज़न set कीजिए.'
                : isTeluguUser
                ? '⚠️ శరీర బరువు సెట్ చేయలేదు — 70 kg డిఫాల్ట్ తీసుకున్నాం. సరైన calorie count కోసం Profile లో బరువు సెట్ చేయండి.'
                : isKannadaUser
                ? '⚠️ ದೇಹ ತೂಕ ಸೆಟ್ ಮಾಡಿಲ್ಲ — ಡಿಫಾಲ್ಟ್ 70 kg ತೆಗೆದುಕೊಂಡಿದ್ದೇವೆ. ನಿಖರ calorie count ಗಾಗಿ Profile ನಲ್ಲಿ ತೂಕ ಸೆಟ್ ಮಾಡಿ.'
                : '⚠️ Body weight not set — defaulted to 70 kg. For accurate calorie counts, set your weight in Profile.'}
            </p>
          </div>
        </div>
      )}

      {localEstimate && (
        <EstimatedCaloriesCard
          calories={localEstimate.calories}
          minutes={localEstimate.minutes}
          activity={localEstimate.activity}
        />
      )}
        </div>
      )}

      {/* Routine detail modal */}
      {openRoutine && (
        <RoutineDetailModal routine={openRoutine} onClose={() => setOpenRoutine(null)} />
      )}
    </div>
  );
};

// ─── Workout Routine Card (Healthify-inspired) ──────────────────────────
const WorkoutRoutineCard: React.FC<{ routine: WorkoutRoutine; onOpen: () => void }> = ({ routine, onOpen }) => {
  const exercisePreview = routine.exercises.slice(0, 3).map(e => e.en.split(' — ')[0]).join(', ');
  return (
    <button
      onClick={onOpen}
      className={`group w-full text-left ${routine.tint} rounded-[20px] border border-[#EDE7D9] p-4 transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-[#D5CCB8] active:scale-[0.99]`}
    >
      <div className="flex items-start gap-3">
        <div
          className="shrink-0 h-11 w-11 rounded-[20px] flex items-center justify-center text-xl"
          style={{ backgroundColor: `${routine.accentColor}20` }}
          aria-hidden
        >
          {routine.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-base font-bold text-[#1A3D28] leading-tight">
              {routine.name.en}
            </p>
            <ChevronRight className="h-4 w-4 text-[#7A9A82] shrink-0 group-hover:text-[#2D5A3D] transition-colors" />
          </div>
          <p className="text-[12px] text-[#7A9A82] italic line-clamp-1 mt-0.5">{routine.name.hi}</p>
          <p className="text-[12px] text-[#2D5A3D] line-clamp-2 mt-1.5">
            {exercisePreview}{routine.exercises.length > 3 ? `, +${routine.exercises.length - 3} more` : ''}
          </p>
          <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-[#EDE7D9]">
            <div className="text-center">
              <p className="font-bold text-[15px]" style={{ color: routine.accentColor }}>{routine.exercises.length}</p>
              <p className="text-[12px] uppercase tracking-wider text-[#7A9A82]">Moves</p>
            </div>
            <div className="text-center border-x border-[#EDE7D9]">
              <p className="font-bold text-[15px]" style={{ color: routine.accentColor }}>{routine.durationMin}:00</p>
              <p className="text-[12px] uppercase tracking-wider text-[#7A9A82]">Min</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-[15px]" style={{ color: routine.accentColor }}>{routine.estCaloriesBurned}</p>
              <p className="text-[12px] uppercase tracking-wider text-[#7A9A82]">Cal</p>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
};

// ─── Routine Detail Modal ───────────────────────────────────────────────
const RoutineDetailModal: React.FC<{ routine: WorkoutRoutine; onClose: () => void }> = ({ routine, onClose }) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="routine-modal-title"
    >
      <div
        className="bg-[#F7F3EC] rounded-t-[20px] sm:rounded-[20px] shadow-2xl w-full sm:max-w-lg max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="h-1.5 w-12 rounded-full bg-[#D5CCB8]" aria-hidden />
        </div>

        {/* Hero */}
        <div
          className={`relative ${routine.tint} px-6 py-5 border-b border-[#EDE7D9]`}
        >
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-[#F7F3EC]"
          >
            <X className="h-4 w-4 text-[#2D5A3D]" />
          </button>
          <div className="flex items-center gap-3">
            <div
              className="h-12 w-12 rounded-[20px] flex items-center justify-center text-xl sm:text-2xl shrink-0"
              style={{ backgroundColor: `${routine.accentColor}25` }}
              aria-hidden
            >
              {routine.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                {routine.category} · {routine.intensity}
              </p>
              <h2 id="routine-modal-title" className="font-display text-xl font-bold text-[#1A3D28] leading-tight">
                {routine.name.en}
              </h2>
              <p className="text-[12px] text-[#7A9A82] italic">{routine.name.hi}</p>
            </div>
          </div>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="text-center bg-white/70 backdrop-blur-sm rounded-lg p-2">
              <p className="text-[12px] uppercase tracking-wider text-[#2D5A3D]">Moves</p>
              <p className="font-bold text-lg" style={{ color: routine.accentColor }}>{routine.exercises.length}</p>
            </div>
            <div className="text-center bg-white/70 backdrop-blur-sm rounded-lg p-2">
              <p className="text-[12px] uppercase tracking-wider text-[#2D5A3D]">Duration</p>
              <p className="font-bold text-lg" style={{ color: routine.accentColor }}>{routine.durationMin}:00</p>
            </div>
            <div className="text-center bg-white/70 backdrop-blur-sm rounded-lg p-2">
              <p className="text-[12px] uppercase tracking-wider text-[#2D5A3D]">Calories</p>
              <p className="font-bold text-lg" style={{ color: routine.accentColor }}>{routine.estCaloriesBurned}</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Best Time */}
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D] mb-1.5">
              Best Time Window
            </p>
            <p className="text-sm text-[#1A3D28] font-semibold flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#7A9A82]" />
              {routine.bestTimeWindow.en}
            </p>
            <p className="text-[12px] text-[#7A9A82] italic">{routine.bestTimeWindow.hi}</p>
          </div>

          {/* Exercises */}
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D] mb-2">
              Exercises{isHindiUser ? ' · व्यायाम' : isTeluguUser ? ' · వ్యాయామాలు' : isKannadaUser ? ' · ವ್ಯಾಯಾಮಗಳು' : ''}
            </p>
            <ol className="space-y-2">
              {routine.exercises.map((ex, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span
                    className="shrink-0 h-6 w-6 rounded-full font-bold text-[12px] flex items-center justify-center"
                    style={{ backgroundColor: `${routine.accentColor}25`, color: routine.accentColor }}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-[#2D5A3D] leading-relaxed">{ex.en}</p>
                    {isHindiUser && ex.hi !== ex.en && (
                      <p className="text-[12px] text-[#7A9A82] italic font-hindi">{ex.hi}</p>
                    )}
                    {isTeluguUser && (ex as any).te && (ex as any).te !== ex.en && (
                      <p className="text-[12px] text-[#7A9A82] italic font-telugu">{(ex as any).te}</p>
                    )}
                    {isKannadaUser && (ex as any).kn && (ex as any).kn !== ex.en && (
                      <p className="text-[12px] text-[#7A9A82] italic font-kannada">{(ex as any).kn}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Safety Flags */}
          <div className="flex flex-wrap gap-1.5">
            {routine.diabetes_friendly && (
              <span className="text-[12px] font-bold px-2 py-1 rounded-full bg-[#FDF3DC] text-[#2D5A3D] border border-[#FDF3DC]">🩸 Diabetic-safe</span>
            )}
            {routine.hypertension_friendly && (
              <span className="text-[12px] font-bold px-2 py-1 rounded-full bg-red-50 text-red-800 border border-red-200">💓 HTN-safe</span>
            )}
            {routine.joint_safe && (
              <span className="text-[12px] font-bold px-2 py-1 rounded-full bg-[#E8F2EB] text-[#1A3D28] border border-[#E8F2EB]">🦴 Joint-safe</span>
            )}
            {routine.phase.includes('clean') && (
              <span className="text-[12px] font-bold px-2 py-1 rounded-full bg-[#FDF3DC] text-[#C9963A] border border-[#FDF3DC]">🌅 Phase 1 OK</span>
            )}
            {routine.phase.includes('heal') && (
              <span className="text-[12px] font-bold px-2 py-1 rounded-full bg-[#E8F2EB] text-[#1A3D28] border border-[#E8F2EB]">🌿 Phase 2 OK</span>
            )}
            {routine.phase.includes('maintain') && (
              <span className="text-[12px] font-bold px-2 py-1 rounded-full bg-[#FDF3DC] text-[#1A3D28] border border-[#E8F2EB]">🌙 Phase 3 OK</span>
            )}
          </div>

          {/* Benefits */}
          <div className="bg-[#E8F2EB]/60 border border-[#EDE7D9] rounded-lg p-3">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28] mb-1">
              Why This Works{isHindiUser ? ' · क्यों फायदा करता है' : isTeluguUser ? ' · ఎందుకు పనిచేస్తుంది' : isKannadaUser ? ' · ಏಕೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ' : ''}
            </p>
            <p className="text-[12px] text-[#2D5A3D] leading-relaxed">{routine.benefits.en}</p>
            {isHindiUser && routine.benefits.hi !== routine.benefits.en && (
              <p className="text-[12px] text-[#7A9A82] italic mt-1 font-hindi">{routine.benefits.hi}</p>
            )}
            {isTeluguUser && (routine.benefits as any).te && (routine.benefits as any).te !== routine.benefits.en && (
              <p className="text-[12px] text-[#7A9A82] italic mt-1 font-telugu">{(routine.benefits as any).te}</p>
            )}
            {isKannadaUser && (routine.benefits as any).kn && (routine.benefits as any).kn !== routine.benefits.en && (
              <p className="text-[12px] text-[#7A9A82] italic mt-1 font-kannada">{(routine.benefits as any).kn}</p>
            )}
            {routine.bookEvidence && (
              <div className="mt-2 pt-2 border-t border-[#EDE7D9] flex items-start gap-1.5">
                <BookOpen className="h-3 w-3 text-[#2D5A3D] mt-0.5 shrink-0" />
                <p className="text-[12px] text-[#1A3D28] italic">{routine.bookEvidence}</p>
              </div>
            )}
          </div>
        </div>

        {/* Sticky CTAs */}
        <div
          className="border-t border-[#EDE7D9] bg-[#F7F3EC] px-4 py-3 shrink-0"
          style={{ paddingBottom: `calc(0.75rem + env(safe-area-inset-bottom, 0px))` }}
        >
          <button
            onClick={onClose}
            className="w-full py-3 rounded-[20px] text-white font-bold text-sm transition-all active:scale-[0.98]"
            style={{ backgroundColor: routine.accentColor }}
          >
            <Flame className="h-4 w-4 inline mr-1.5" />
            Start This Routine
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExerciseLogger;


