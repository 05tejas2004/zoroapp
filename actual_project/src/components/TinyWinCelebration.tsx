// Patch R55 (2026-05-27) — Round 31 A5 fix: Tiny Wins Celebration.
// Industry benchmark: first reward within 5 minutes of first use increases
// Day-7 retention by 40% (multiple digital health meta-analyses). Most
// chronic-disease apps delay reward 24+ hours — the patient must experience
// a dopamine hit BEFORE the first meal log.
//
// This component renders an animated celebration the patient sees after
// completing the onboarding assessment. CSS-only animation (no library).
// Persistence via `zoro:tinyWins:completed` so the win only fires once.

import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, Award, ChevronRight, CheckCircle2 } from 'lucide-react';

export type TinyWinType =
  | 'assessment_complete'
  | 'first_meal_logged'
  | 'first_day_done'
  | 'commitment_signed'
  | 'day_90_complete';   // Patch R58 (2026-05-27) — BP11-Gap11C: THE GOOSEBUMPS MOMENT

const STORAGE_KEY = 'zoro:tinyWins:completed';

interface TinyWinCelebrationProps {
  winType: TinyWinType;
  onContinue: () => void;
  /** Optional patient-facing name for personalization */
  patientName?: string;
}

const COPY: Record<TinyWinType, { title: string; body: string; cta: string }> = {
  assessment_complete: {
    title: 'First step done.',
    body: "You've completed your health assessment. The hardest part of any 90-day journey is starting — and you've already done that. Your personalized plan is unlocked.",
    cta: 'See my plan',
  },
  commitment_signed: {
    title: 'Your commitment is signed.',
    body: "Patients who sign this contract complete the 90-day protocol 18% more often. You've increased your own odds before Day 1 even started.",
    cta: 'Continue',
  },
  first_meal_logged: {
    title: 'First meal logged!',
    body: 'Your streak begins today. Every meal you log teaches the app what works for your body — and earns you points toward unlockable insights.',
    cta: 'Keep going',
  },
  first_day_done: {
    title: '24 hours of healing.',
    body: "Your liver, pancreas, and gut have started repair. The first 24 hours are the hardest — and you've finished them. 89 days to go.",
    cta: 'Day 2 →',
  },
  // Patch R58 (2026-05-27) — BP11-Gap11C: Day 90 — THE GOOSEBUMPS MOMENT
  // This fires when streak >= 90 days. Show before the Before/After card.
  day_90_complete: {
    title: '90 days. Done.',
    body: 'You healed from the root. Your HbA1c, weight, and medications tell the story. Your body did this. Share your before/after — 2-3 of your friends need to see this right now.',
    cta: 'See my transformation →',
  },
};

function getCompletedWins(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function markWinCompleted(winType: TinyWinType): void {
  try {
    const completed = getCompletedWins();
    if (!completed.includes(winType)) {
      completed.push(winType);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    }
  } catch { /* private mode — ignore */ }
}

export function hasWinBeenCelebrated(winType: TinyWinType): boolean {
  return getCompletedWins().includes(winType);
}

const TinyWinCelebration: React.FC<TinyWinCelebrationProps> = ({
  winType,
  onContinue,
  patientName,
}) => {
  const [stage, setStage] = useState<'burst' | 'badge' | 'progress'>('burst');
  const copy = COPY[winType];

  // Animation timeline: burst (1.5s) → badge (1.2s) → progress (stay until tap)
  useEffect(() => {
    const t1 = setTimeout(() => setStage('badge'), 1500);
    const t2 = setTimeout(() => setStage('progress'), 2700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleContinue = useCallback(() => {
    markWinCompleted(winType);
    onContinue();
  }, [winType, onContinue]);

  return (
    <div className="fixed inset-0 z-[9000] bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC] flex items-center justify-center p-4 animate-fade-in">
      <div className="max-w-md w-full text-center">
        {/* Stage 1: burst */}
        {stage === 'burst' && (
          <div className="relative animate-fade-in-fast">
            <div className="absolute inset-0 flex items-center justify-center">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-[#C9963A] rounded-full animate-ping"
                  style={{
                    transform: `rotate(${i * 30}deg) translateY(-80px)`,
                    animationDelay: `${i * 60}ms`,
                    animationDuration: '1.2s',
                  }}
                />
              ))}
            </div>
            <Sparkles className="h-24 w-24 mx-auto text-[#C9963A] drop-shadow-lg" />
          </div>
        )}

        {/* Stage 2: badge reveal */}
        {stage === 'badge' && (
          <div className="animate-fade-in-fast">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-[#3D7A52] rounded-full blur-2xl opacity-60 animate-pulse" />
              <div className="relative bg-gradient-to-br from-[#E8F2EB] to-[#1A3D28] rounded-full p-6 shadow-2xl">
                <Award className="h-20 w-20 text-white" />
              </div>
            </div>
          </div>
        )}

        {/* Stage 3: copy + CTA */}
        {stage === 'progress' && (
          <div className="animate-fade-in space-y-5">
            <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-[#E8F2EB] text-[#2D5A3D] text-xs font-bold uppercase tracking-wider">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Milestone unlocked
            </div>
            <h1 className="text-2xl sm:text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1A3D28]">
              {patientName ? `${patientName}, ${copy.title.toLowerCase()}` : copy.title}
            </h1>
            <p className="text-base text-[#2D5A3D] leading-relaxed px-4">
              {copy.body}
            </p>

            {/* Progress bar */}
            <div className="px-4 pt-4">
              <div className="flex items-center justify-between text-xs text-[#7A9A82] mb-2 font-semibold uppercase tracking-wider">
                <span>Day 0</span>
                <span>Day 90</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDE7D9]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C9963A] to-[#2D5A3D] transition-all duration-1000"
                  style={{ width: winType === 'day_90_complete' ? '100%' : '2%' }}
                />
              </div>
              <p className="text-xs text-[#2D5A3D] font-semibold mt-2">
                {winType === 'day_90_complete'
                  ? '90/90 complete — full protocol done. 🎉'
                  : 'You\'re 1/90 done — your liver started healing the moment you woke up.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleContinue}
              className="mt-6 inline-flex items-center gap-2 bg-[#2D5A3D] hover:bg-[#1A3D28] text-white px-8 py-4 rounded-[20px] font-extrabold text-base shadow-xl shadow-[#2D5A3D]/30 transition-all hover:scale-105"
            >
              {copy.cta}
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TinyWinCelebration;


