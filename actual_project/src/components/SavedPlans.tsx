

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type { SavedPlan, DietPlan, DailyPlan, Meal } from '../types';
import { useAppContext } from './AppContext';

// NOTE: The following components are adapted from DietPlanDisplay.tsx to be self-contained
// for this view, ensuring consistency without complex refactoring.

const SpeakerIcon: React.FC<{isLoading: boolean, isPlaying: boolean}> = ({ isLoading, isPlaying }) => {
    if (isLoading) return <div className="h-5 w-5 border-2 border-[#8AA08F] border-t-[#2D5A3D] rounded-full animate-spin"></div>;
    if (isPlaying) return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 3.25a.75.75 0 01.75.75v12a.75.75 0 01-1.5 0V4A.75.75 0 0110 3.25zM6.25 6a.75.75 0 01.75.75v6.5a.75.75 0 01-1.5 0V6.75A.75.75 0 016.25 6zM13.75 6a.75.75 0 01.75.75v6.5a.75.75 0 01-1.5 0V6.75A.75.75 0 0113.75 6z" /></svg>;
    return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9.25 4.25a.75.75 0 00-1.5 0v11.5a.75.75 0 001.5 0V4.25zM12.25 7.25a.75.75 0 00-1.5 0v5.5a.75.75 0 001.5 0v-5.5zM6.25 7.25a.75.75 0 00-1.5 0v5.5a.75.75 0 001.5 0v-5.5zM15.25 9.25a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5z" /></svg>;
};

const RecipeDetails: React.FC<{meal: Meal}> = ({ meal }) => {
  return (
    <div className="mt-4 text-sm text-[#2D5A3D] dark:text-slate-200 space-y-4 pt-4 border-t border-[#EDE7D9] dark:border-slate-600/50 animate-fade-in-slow">
        <div>
          <h5 className="font-bold text-[#1A3D28] dark:text-slate-100 mb-2">Ingredients</h5>
          <ul className="list-disc list-inside space-y-1 pl-2">
            {meal.ingredients.map((ingredient, index) => (
              <li key={index}>{ingredient}</li>
            ))}
          </ul>
        </div>
        <div>
          <h5 className="font-bold text-[#1A3D28] dark:text-slate-100 mb-2">Instructions</h5>
          <p className="pl-2">{meal.instructions}</p>
        </div>
    </div>
  );
};

const MealCard: React.FC<{ meal: Meal; mealType: string; voice?: string; }> = ({ meal, mealType }) => {
  const [isRecipeVisible, setIsRecipeVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const isAudioPlayerLoading = false;
  const isGeneratingAudio = false;

  // Local TTS via Web Speech API (Light v1 — no API).
  const handlePlayTTS = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(`${meal.name}. ${meal.description}`);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  }, [isPlaying, meal.name, meal.description]);

  const mealIcons: Record<string, React.ReactNode> = {
    Breakfast: <span>🥞</span>, Lunch: <span>🥗</span>, Dinner: <span>🍲</span>, Snacks: <span>🍎</span>, Liquids: <span>💧</span>,
  };
  const MacroPill: React.FC<{label: string, value: number, unit: string, color: string}> = ({label, value, unit, color}) => (
    <div className="flex items-center gap-2 bg-[#EDE7D9] dark:bg-slate-700/50 rounded-full px-3 py-1 text-sm">
        <span className={`w-2.5 h-2.5 rounded-full ${color}`}></span>
        <span className="font-semibold text-[#2D5A3D] dark:text-slate-200">{label}:</span>
        <span className="text-[#2D5A3D] dark:text-slate-300">{value}{unit}</span>
    </div>
  );
  const isLoading = isAudioPlayerLoading || isGeneratingAudio;

  return (
    <div className="soft-ui-card p-4">
      <div className="flex justify-between items-start gap-4">
        <div className="flex items-start gap-3">
          <div className="text-xl sm:text-2xl mt-1">{mealIcons[mealType]}</div>
          <div>
            <h4 className="font-bold text-lg text-[#1A3D28] dark:text-slate-100">{meal.name}</h4>
            <p className="text-sm text-[#2D5A3D] dark:text-slate-300 mt-1">{meal.description}</p>
          </div>
        </div>
         <button onClick={handlePlayTTS} disabled={isLoading} aria-label="Read meal details aloud" className="p-2 flex-shrink-0 rounded-full text-[#7A9A82] dark:text-slate-500 hover:bg-[#EDE7D9]/70 dark:hover:bg-slate-600/50 hover:text-[#2D5A3D] dark:hover:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2D5A3D] disabled:opacity-50">
          <SpeakerIcon isLoading={isLoading} isPlaying={isPlaying} />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <MacroPill label="Calories" value={meal.calories} unit="kcal" color="bg-[#C9963A]" />
        <MacroPill label="Protein" value={meal.protein} unit="g" color="bg-[#C9963A]" />
        <MacroPill label="Carbs" value={meal.carbs} unit="g" color="bg-[#3D7A52]" />
        <MacroPill label="Fats" value={meal.fats} unit="g" color="bg-[#3D7A52]" />
      </div>
      <div className="mt-4"><button onClick={() => setIsRecipeVisible(!isRecipeVisible)} className="flex items-center gap-1 text-sm font-semibold text-[#2D5A3D] dark:text-emerald-400 hover:text-[#2D5A3D] dark:hover:text-emerald-300 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] rounded" aria-expanded={isRecipeVisible}>{isRecipeVisible ? 'Hide Recipe' : 'View Recipe'}<svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-200 ${isRecipeVisible ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg></button></div>
      {isRecipeVisible && <RecipeDetails meal={meal} />}
    </div>
  );
};

// Patch R30 (2026-05-25) — Round 19 MEDIUM fix: added veganProteinBridge slot
// so saved vegan plans also surface the auto-bridge meal. Was missing — same
// "Integration ≠ Existence" narrow-sweep pattern as DietPlanDisplay.
// Patch R31 (2026-05-25) — Round 20 MEDIUM D1: added 'nightTonic' (was missing
// pre-existing — saved plans with night tonic data couldn't display it).
type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'liquids' | 'veganProteinBridge' | 'nightTonic';

const DailyPlanCard: React.FC<{ dailyPlan: DailyPlan; voice: string; }> = ({ dailyPlan, voice }) => {
  if (!dailyPlan) {
    return <div className="p-4 text-center text-[#7A9A82]">No data available for this day.</div>;
  }
  const [activeMeal, setActiveMeal] = useState<MealType>('breakfast');

  // Patch R31 (2026-05-25) — Round 20 LOW D2: reordered tabs to match
  // DietPlanDisplay convention: breakfast → liquids → lunch → snacks →
  // (bridge if vegan) → dinner → 9 PM. Logical meal-time order.
  // Patch R33 (2026-05-25) — Round 21 LOW perf fix: useMemo to stabilize
  // array reference (parallel to DietPlanDisplay R33 fix).
  const mealTypes = useMemo<{ id: MealType; name: string; icon: React.ReactNode }[]>(() => [
    { id: 'breakfast', name: 'Breakfast', icon: <span>🥞</span> },
    { id: 'liquids', name: 'Liquids', icon: <span>💧</span> },
    { id: 'lunch', name: 'Lunch', icon: <span>🥗</span> },
    { id: 'snacks', name: 'Snacks', icon: <span>🍎</span> },
    ...(dailyPlan.veganProteinBridge ? [{ id: 'veganProteinBridge' as MealType, name: '5 PM Bridge', icon: <span>🌱</span> }] : []),
    { id: 'dinner', name: 'Dinner', icon: <span>🍲</span> },
    ...(dailyPlan.nightTonic ? [{ id: 'nightTonic' as MealType, name: '9 PM', icon: <span>🫒</span> }] : []),
  ], [dailyPlan.veganProteinBridge, dailyPlan.nightTonic]);

  // Patch R31 (2026-05-25) — Round 20 HIGH H1: useEffect guard to reset
  // activeMeal when the currently-active tab disappears (prevents crash
  // when patient switches diet types mid-session).
  useEffect(() => {
    const isActiveStillValid = mealTypes.some(m => m.id === activeMeal);
    if (!isActiveStillValid) {
      setActiveMeal('breakfast');
    }
  }, [activeMeal, mealTypes]);
  const currentMeal = dailyPlan[activeMeal];

  return (
    <div className="p-4 border-t border-[#EDE7D9] dark:border-slate-600/50">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center bg-[#EDE7D9] dark:bg-slate-700/50 p-2 rounded-lg mb-4">
          <div><p className="text-xs text-[#7A9A82] dark:text-slate-500">Total Calories</p><p className="font-bold text-[#1A3D28] dark:text-slate-100">{dailyPlan.dailyTotals?.calories} kcal</p></div>
          <div><p className="text-xs text-[#7A9A82] dark:text-slate-500">Protein</p><p className="font-bold text-[#1A3D28] dark:text-slate-100">{dailyPlan.dailyTotals?.protein}g</p></div>
          <div><p className="text-xs text-[#7A9A82] dark:text-slate-500">Carbs</p><p className="font-bold text-[#1A3D28] dark:text-slate-100">{dailyPlan.dailyTotals?.carbs}g</p></div>
          <div><p className="text-xs text-[#7A9A82] dark:text-slate-500">Fats</p><p className="font-bold text-[#1A3D28] dark:text-slate-100">{dailyPlan.dailyTotals?.fats}g</p></div>
      </div>
      <div className="flex flex-wrap gap-1 border-b border-[#EDE7D9] dark:border-slate-600 mb-4">
        {mealTypes.map(({ id, name, icon }) => ( <button key={id} onClick={() => setActiveMeal(id)} className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-t-md border-b-2 transition-colors ${activeMeal === id ? 'border-[#2D5A3D] text-[#2D5A3D] dark:text-emerald-400' : 'border-transparent text-[#7A9A82] dark:text-slate-500 hover:text-[#2D5A3D] dark:hover:text-slate-200'}`}>{icon}{name}</button>))}
      </div>
      {/* Patch R33 (2026-05-25) — defense-in-depth null-safe access. */}
      <div key={activeMeal} className="animate-fade-in-fast">{currentMeal && <MealCard meal={currentMeal} mealType={mealTypes.find(m => m.id === activeMeal)?.name ?? ''} voice={voice} />}</div>
    </div>
  );
};

const SavedDayItem: React.FC<{ dailyPlan: DailyPlan; voice: string; }> = ({ dailyPlan, voice }) => {
    const [isDayExpanded, setIsDayExpanded] = useState(false);
    return(
      <div className="border-t border-[#EDE7D9] dark:border-slate-600/50">
        <button onClick={() => setIsDayExpanded(prev => !prev)} className="w-full text-left p-4 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-md text-[#2D5A3D] dark:text-emerald-400">{dailyPlan.day}</h3>
            <p className="text-sm text-[#2D5A3D] dark:text-slate-300">{dailyPlan.summary}</p>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-[#7A9A82] transition-transform duration-300 ${isDayExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
        </button>
        {isDayExpanded && voice && <DailyPlanCard dailyPlan={dailyPlan} voice={voice} />}
      </div>
    );
};


const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _spLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _spLang === 'te';
const isKannadaUser = _spLang === 'kn';

export const SavedPlans: React.FC = () => {
  const { savedPlans: plans, handleDeleteSavedPlan: onDelete, voice } = useAppContext();
  const [activePlanId, setActivePlanId] = useState<string | null>(null);

  const togglePlan = (id: string) => {
    setActivePlanId(prev => (prev === id ? null : id));
  };

  return (
    <div className="space-y-5 mx-auto max-w-4xl">
      {/* ✨ Healing-window banner */}
      <div className="relative rounded-[20px] overflow-hidden border border-[#EDE7D9] bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC] p-5">
        <div className="absolute -top-6 -right-4 w-32 h-32 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-2xl pointer-events-none" />
        <div className="relative">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D] mb-1.5">
            ✨ Your Healing Library
          </p>
          <h2 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent">
            Saved Diet Plans
          </h2>
          <p className="text-sm text-foreground/80 italic mt-2 leading-snug">
            Every plan is a moment in time — review, refer, share with your doctor.
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              हर plan एक समय का चित्र — देखें, उपयोग करें, डॉक्टर से साझा करें।
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              ప్రతి plan ఒక సమయపు చిత్రం — చూడండి, ఉపయోగించండి, డాక్టర్‌తో share చేయండి.
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              ಪ್ರತಿ plan ಒಂದು ಸಮಯದ ಚಿತ್ರ — ನೋಡಿ, ಬಳಸಿ, ವೈದ್ಯರೊಂದಿಗೆ share ಮಾಡಿ.
            </p>
          )}
        </div>
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-12 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9]">
          <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-[#7A9A82] dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          </svg>
          <h3 className="mt-4 text-base font-semibold text-[#1A3D28] dark:text-slate-100">No saved plans yet</h3>
          <p className="mt-1 text-sm text-[#7A9A82] dark:text-slate-500">Generate a diet plan and save it — it'll appear here.</p>
          {isHindiUser && <p className="text-xs text-[#7A9A82] italic mt-1 font-hindi">Diet plan बनाएँ और save करें — यहाँ दिखेगा।</p>}
          {isTeluguUser && <p className="text-xs text-[#7A9A82] italic mt-1 font-telugu">Diet plan తయారు చేసి save చేయండి — ఇక్కడ కనిపిస్తుంది.</p>}
          {isKannadaUser && <p className="text-xs text-[#7A9A82] italic mt-1 font-kannada">Diet plan ತಯಾರಿಸಿ save ಮಾಡಿ — ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.</p>}
        </div>
      ) : (
      <div className="space-y-3">
        {plans.map(savedPlan => {
          const isActive = activePlanId === savedPlan.id;
          // Rotate tints for visual variety
          const tints = ['tint-emerald', 'tint-amber', 'tint-mint', 'tint-sky', 'tint-lavender'];
          const tint = tints[parseInt(savedPlan.id.replace(/\D/g, '').slice(-1) || '0', 10) % tints.length];
          return (
            <div key={savedPlan.id} className={`${tint} rounded-[20px] border border-[#EDE7D9] overflow-hidden transition-all hover:shadow-md`}>
              <div className="p-4 flex justify-between items-start gap-3 bg-transparent">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base">📋</span>
                    <h3 className="font-bold text-base text-[#1A3D28] truncate">{savedPlan.name}</h3>
                  </div>
                  <p className="text-sm font-semibold text-[#2D5A3D] dark:text-slate-200 truncate">{savedPlan.plan.planTitle}</p>
                  <p className="text-xs text-[#7A9A82] mt-1">
                    Saved {new Date(savedPlan.savedOn).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onDelete(savedPlan.id)} className="p-2 text-[#7A9A82] dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full" aria-label="Delete plan">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  </button>
                  <button onClick={() => togglePlan(savedPlan.id)} className="p-2 text-[#7A9A82] dark:text-slate-500 hover:text-[#2D5A3D] dark:hover:text-slate-200" aria-label={isActive ? "Collapse plan" : "Expand plan"}>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-transform duration-300 ${isActive ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </button>
                </div>
              </div>
              {isActive && (
                <div className="space-y-4 animate-fade-in-fast">
                  <div className="p-4 pt-0">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1A3D28] dark:text-slate-100">{savedPlan.plan.planTitle}</h2>
                    <p className="mt-1 text-[#2D5A3D] dark:text-slate-300 whitespace-pre-line">{savedPlan.plan.introduction}</p>
                  </div>
                  {savedPlan.plan.dailyPlans.map(dp => (
                    <SavedDayItem key={dp.day} dailyPlan={dp} voice={voice || 'Zephyr'} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};
