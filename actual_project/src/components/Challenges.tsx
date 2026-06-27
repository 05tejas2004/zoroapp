import React, { useMemo, useState } from 'react';
import type { Achievement, Challenge, ChallengeProgress, DailyLogs, FitnessData, JournalEntries, UserData, WorkoutLog, Meal } from '../types';
// Sir's directive (2026-05-23): generatePersonalChallenge removed — Light v1 = no API.
// Local book-protocol challenge picker replaces it.
import { PROTOCOL_ACHIEVEMENTS, GENERIC_ACHIEVEMENTS } from './Achievements';
import { useStreak } from '../hooks/useStreak';
import LoadingSpinner from './LoadingSpinner';


interface ChallengesProps {
  progress: ChallengeProgress;
  dailyLogs: DailyLogs;
  fitnessData: FitnessData | null;
  journalEntries: JournalEntries;
  workoutLogs: WorkoutLog[];
  userChallenges: Challenge[];
  onAcceptChallenge: (challenge: Challenge) => void;
  userData: UserData;
  achievements: Achievement[];
}

const ALL_CHALLENGES: Challenge[] = [
    { id: 'log7', name: '7-Day Logging Streak', description: 'Log at least one meal every day for a full week.', goal: 7, unit: 'days', durationDays: 7, icon: '📅', type: 'logging' },
    { id: 'water3', name: 'Hydration Challenge', description: 'Log at least 8 glasses of water for 3 days this week.', goal: 3, unit: 'days', durationDays: 7, icon: '💧', type: 'water'},
    { id: 'steps50k', name: 'Weekly Steps Goal', description: 'Reach a total of 50,000 steps this week. (Displays today\'s steps due to app limitations)', goal: 50000, unit: 'steps', durationDays: 7, icon: '👟', type: 'steps'},
];


const ChallengeCard: React.FC<{ challenge: Challenge, progressValue: number }> = ({ challenge, progressValue }) => {
    const progressPercent = Math.min((progressValue / challenge.goal) * 100, 100);
    // R113 (PERFECTION-AUDIT P3): fabricated "Community Average" (Math.random) REMOVED —
    // Light v1 has no backend → there is no real community data. Showing fake social-proof
    // to patients is a false-confidence violation (Rule 5/10).

    return (
        <div className="bg-[#F7F3EC] p-6 rounded-[20px] border border-[#EDE7D9] shadow-sm hoverable-card">
            <div className="flex items-start gap-4">
                <div className="text-2xl sm:text-4xl">{challenge.icon}</div>
                <div>
                    <h3 className="font-bold text-lg text-[#1A3D28]">{challenge.name}</h3>
                    <p className="text-sm text-[#2D5A3D] mt-1">{challenge.description}</p>
                </div>
            </div>
            <div className="mt-4 space-y-3">
                <div>
                    <div className="flex justify-between items-baseline mb-1 text-sm">
                        <span className="font-semibold text-[#2D5A3D]">Your Progress</span>
                        <span className="text-[#7A9A82]">{progressValue.toLocaleString()} / {challenge.goal.toLocaleString()} {challenge.unit}</span>
                    </div>
                    <div className="w-full bg-[#EDE7D9] rounded-full h-3">
                        <div className="bg-[#2D5A3D] h-3 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SuggestedChallengeCard: React.FC<{ challenge: Challenge, onAccept: () => void; onDecline: () => void }> = ({ challenge, onAccept, onDecline }) => (
    <div className="bg-[#F7F3EC] p-6 rounded-[20px] border-2 border-dashed border-[#C8E0CE] shadow-lg animate-fade-in">
        <div className="flex items-start gap-4">
            <div className="text-2xl sm:text-4xl">{challenge.icon}</div>
            <div>
                <h3 className="font-bold text-lg text-[#1A3D28]">{challenge.name}</h3>
                <p className="text-sm text-[#2D5A3D] mt-1">{challenge.description}</p>
                <p className="text-sm font-bold text-[#2D5A3D] mt-2">Goal: {challenge.goal} {challenge.unit} in {challenge.durationDays} days</p>
            </div>
        </div>
        <div className="mt-4 flex justify-end gap-4">
            <button onClick={onDecline} className="font-semibold text-[#2D5A3D] px-4 py-2 rounded-lg hover:bg-[#EDE7D9]">Decline</button>
            <button onClick={onAccept} className="ui-button-primary">Accept Challenge</button>
        </div>
    </div>
);


const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _chLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _chLang === 'te';
const isKannadaUser = _chLang === 'kn';

const Challenges: React.FC<ChallengesProps> = (props) => {
    const { progress, dailyLogs, fitnessData, journalEntries, workoutLogs, userChallenges, onAcceptChallenge, userData, achievements } = props;
    const { currentStreak, longestStreak } = useStreak(dailyLogs);
    const achievedMap = useMemo(() => new Map(achievements.map(a => [a.id, a])), [achievements]);
    const protocolUnlocked = PROTOCOL_ACHIEVEMENTS.filter(a => achievedMap.has(a.id)).length;
    const genericUnlocked = GENERIC_ACHIEVEMENTS.filter(a => achievedMap.has(a.id)).length;
    const totalUnlocked = protocolUnlocked + genericUnlocked;
    const totalCount = PROTOCOL_ACHIEVEMENTS.length + GENERIC_ACHIEVEMENTS.length;
    
    // Sir's directive (2026-05-23): AI Challenge Generator state + handlers removed.
    // Light v1 = no Gemini API. Local book-protocol challenge picker (see render)
    // calls onAcceptChallenge directly with pre-defined book challenges.

    const calculateProgress = (challenge: Challenge): number => {
        const today = new Date();
        const past7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            return d.toISOString().split('T')[0];
        });
        
        const challengeStartDate = new Date();
        challengeStartDate.setDate(challengeStartDate.getDate() - (challenge.durationDays - 1));

        switch(challenge.type) {
            case 'logging': {
                // Patch R55 (2026-05-27) — Round 31 D4 fix: streak consolidation.
                // Previously this component computed streak independently — drift risk
                // when useStreak hook updates its grace-period or boundary logic.
                // Now: single source of truth via useStreak hook (already imported).
                // Cap at 7 to match challenge spec (7-day logging streak).
                return Math.min(currentStreak, 7);
            }
            case 'water': {
                let daysMetGoal = 0;
                for (const date of past7Days) {
                    const entry = journalEntries[date];
                    if (entry && entry.waterIntake && entry.waterIntake >= 8) {
                        daysMetGoal++;
                    }
                }
                return daysMetGoal;
            }
            case 'steps': {
                return fitnessData?.steps || 0; 
            }
            case 'workout_minutes': {
                const relevantLogs = workoutLogs.filter(log => new Date(log.date) >= challengeStartDate);
                return relevantLogs.reduce((total, log) => {
                    // Patch R45 (2026-05-26) — Round 25 grand audit: added radix 10 to parseInt calls to prevent NaN bugs on strings with leading zeros.
                    const minutes = parseInt(log.duration.match(/\d+/)?.[0] || '0', 10);
                    return total + minutes;
                }, 0);
            }
            case 'calorie_consistency': {
                const rangeMatch = challenge.description.match(/(\d+)\s*and\s*(\d+)\s*kcal/);
                if (!rangeMatch) return 0;
                const min = parseInt(rangeMatch[1], 10);
                const max = parseInt(rangeMatch[2], 10);
                
                return Object.entries(dailyLogs).filter(([date, meals]: [string, Meal[]]) => {
                    if (new Date(date) < challengeStartDate) return false;
                    const totalCals = (meals || []).reduce((sum, meal) => {
                        if (!meal) return sum; // Safety Check
                        return sum + (meal.calories || 0);
                    }, 0);
                    return totalCals >= min && totalCals <= max;
                }).length;
            }
            default:
                return 0;
        }
    };

  const allActiveChallenges = useMemo(() => [...ALL_CHALLENGES, ...userChallenges], [userChallenges]);

  return (
    <div className="tint-amber rounded-lg border p-6 md:p-8">
      <div className="text-center mb-6">
        <h2 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#C9963A] via-[#2D5A3D] to-[#1A3D28] bg-clip-text text-transparent">
          Motivation{isHindiUser ? ' · प्रेरणा' : isTeluguUser ? ' · ప్రేరణ' : isKannadaUser ? ' · ಪ್ರೇರಣೆ' : ''}
        </h2>
        <p className="mt-2 text-muted-foreground italic max-w-2xl mx-auto">
          Your streak · badges · weekly challenges{isHindiUser ? ' — एक जगह' : isTeluguUser ? ' — ఒక చోట' : isKannadaUser ? ' — ಒಂದೆಡೆ' : ''}
        </p>
      </div>

      {/* Streak + Badge summary card */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-[#F7F3EC] rounded-[20px] p-4 border-2 border-[#FDF3DC] shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl sm:text-2xl" aria-hidden>🔥</span>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#C9963A]">Current Streak</p>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#C9963A] tabular-nums leading-none">
            {currentStreak}<span className="text-sm font-medium text-[#7A9A82] ml-1">day{currentStreak === 1 ? '' : 's'}</span>
          </p>
          {longestStreak > currentStreak && (
            <p className="text-[12px] text-[#7A9A82] italic mt-1">Best: {longestStreak} days</p>
          )}
        </div>
        <div className="bg-[#F7F3EC] rounded-[20px] p-4 border-2 border-[#FDF3DC] shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl sm:text-2xl" aria-hidden>🏆</span>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#C9963A]">Badges</p>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#C9963A] tabular-nums leading-none">
            {totalUnlocked}<span className="text-sm font-medium text-[#7A9A82] ml-1">/ {totalCount}</span>
          </p>
          <p className="text-[12px] text-[#7A9A82] italic mt-1">
            {protocolUnlocked} protocol · {genericUnlocked} engagement
          </p>
        </div>
      </div>

       {/* Sir's directive (2026-05-23): "AI Challenge Generator" REPLACED with
            book-protocol challenge picker. Light v1 = no API. Pre-defined
            challenges drawn directly from Heal From The Root book chapters. */}
       <div className="mb-8 p-5 style={{ background: 'var(--cream)' }} rounded-[20px] border border-[#EDE7D9] shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-base">🌿</span>
              <h3 className="font-display font-bold text-lg text-[#1A3D28]">Pick a Book Challenge</h3>
            </div>
            <p className="text-xs text-[#1A3D28] italic mb-3">
              Curated from Dr. Srinivas's protocol — start with one, build the habit, then layer the next.
              {' '}<strong className="text-[#1A3D28] not-italic">Honor system:</strong> progress reflects your daily app engagement. Track adherence in your Daily Log.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { emoji: '💧', title: '7 Days · Ash Gourd Juice on Waking',  subtitle: 'Book Ch.12 — first daily detox act · log daily to count',         target: 7, type: 'logging' as const },
                { emoji: '🥛', title: '7 Days · Probiotic Milk before 9 AM', subtitle: 'Book Ch.12 — morning protein window · log daily to count',       target: 7, type: 'logging' as const },
                { emoji: '🚶', title: '15-min Walk after Lunch · 7 days',    subtitle: 'Book Ch.10 — drops post-meal glucose 20-30% · log exercise',     target: 105, type: 'workout_minutes' as const },
                { emoji: '🌙', title: 'Sleep by 10 PM · 5 nights',            subtitle: 'Book Ch.8 — liver repair starts 10 PM · self-mark daily',       target: 5, type: 'logging' as const },
              ].map((ch, i) => (
                <button
                  key={i}
                  onClick={() => {
                    // CB-AUDIT-FIX (2026-05-23): per-challenge type for accurate tracking.
                    // Walk → workout_minutes (15min × 7 days = 105). Others → logging
                    // (engagement-streak proxy with honor-system disclaimer in panel header).
                    const challenge: Challenge = {
                      id: `book_challenge_${Date.now()}_${i}`,
                      name: ch.title,
                      description: ch.subtitle,
                      goal: ch.target,
                      unit: ch.type === 'workout_minutes' ? 'minutes' : 'days',
                      durationDays: ch.type === 'workout_minutes' ? 7 : ch.target,
                      icon: ch.emoji,
                      type: ch.type,
                    };
                    onAcceptChallenge(challenge);
                  }}
                  className="text-left p-3 rounded-[20px] bg-[#F7F3EC] border border-[#EDE7D9] hover:border-[#3D7A52] hover:shadow-md transition-all active:scale-[0.98]"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-[#E8F2EB] to-[#FDF3DC] flex items-center justify-center shrink-0">
                      <span className="text-xl">{ch.emoji}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#1A3D28] leading-tight">{ch.title}</p>
                      <p className="text-[12px] text-[#2D5A3D] mt-0.5 italic">{ch.subtitle}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-[#2D5A3D] italic text-center">
              💡 Personalised challenges coming in Pro v2.
            </p>
        </div>


      <div className="space-y-6">
        {allActiveChallenges.map(challenge => (
          <ChallengeCard key={challenge.id} challenge={challenge} progressValue={calculateProgress(challenge)} />
        ))}
      </div>

      {/* Achievements / Badges section */}
      <div className="mt-8 pt-6 border-t-2 border-[#EDE7D9]">
        <div className="text-center mb-4">
          <h3 className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-[#C9963A] via-[#2D5A3D] to-[#1A3D28] bg-clip-text text-transparent">
            Achievement Badges{isHindiUser ? ' · उपलब्धि बैज' : isTeluguUser ? ' · సాధన బ్యాడ్జులు' : isKannadaUser ? ' · ಸಾಧನೆ ಬ್ಯಾಡ್ಜ್‌ಗಳು' : ''}
          </h3>
          <p className="text-xs text-muted-foreground italic mt-1">
            Protocol milestones unlock automatically · stay consistent
          </p>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {[...PROTOCOL_ACHIEVEMENTS, ...GENERIC_ACHIEVEMENTS].map(a => {
            const unlocked = achievedMap.has(a.id);
            return (
              <div
                key={a.id}
                className={`p-2 rounded-lg border text-center transition-all ${
                  unlocked
                    ? 'bg-[#F7F3EC] border-[#C9963A] shadow-sm'
                    : 'bg-[#F7F3EC] border-[#EDE7D9] opacity-60'
                }`}
                title={a.description}
              >
                <div className={`text-xl sm:text-2xl ${unlocked ? '' : 'grayscale opacity-50'}`} aria-hidden>
                  {a.icon}
                </div>
                <p className={`text-[12px] font-bold leading-tight mt-1 ${unlocked ? 'text-[#1A3D28]' : 'text-[#7A9A82]'}`}>
                  {a.name}
                </p>
              </div>
            );
          })}
        </div>
      </div>

       <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Challenges;
