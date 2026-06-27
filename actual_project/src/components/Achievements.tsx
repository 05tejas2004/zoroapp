





import React from 'react';
import type { Achievement } from '../types';

interface AchievementsProps {
  achieved: Achievement[];
}

// Generic engagement achievements
const GENERIC_ACHIEVEMENTS: Omit<Achievement, 'achievedOn'>[] = [
  { id: 'log1', name: 'First Log!', description: 'You logged your very first meal.', icon: '🥇' },
  { id: 'log7', name: 'Consistent Logger', description: 'Logged meals for 7 days in a row.', icon: '📅' },
  { id: 'journal1', name: 'Journalist', description: 'Made your first journal entry.', icon: '✍️' },
  { id: 'perfect_week', name: 'Perfect Week', description: 'Stayed within your calorie goals for 7 straight days.', icon: '🎯' },
  { id: 'workout1', name: 'First Workout', description: 'Started your first workout routine.', icon: '💪' },
  { id: 'water5', name: 'Hydration Hero', description: 'Drank 8 glasses of water in a day.', icon: '💧' },
  { id: 'explorer', name: 'App Explorer', description: 'Used 5 different features of the app.', icon: '🗺️' },
  { id: 'planner', name: 'Master Planner', description: 'Generated your first 7-day diet plan.', icon: '🗓️' },
  { id: 'triple_threat', name: 'Triple Threat', description: 'Logged breakfast, lunch, and dinner in one day.', icon: '🍽️' },
];

// Book-protocol-specific achievements (Heal From The Root milestones)
const PROTOCOL_ACHIEVEMENTS: Omit<Achievement, 'achievedOn'>[] = [
  { id: 'first_fast_14h', name: 'Autophagy Unlocked', description: 'Completed your first 14-hour fast — cellular cleanup begins.', icon: '✨' },
  { id: 'first_fast_16h', name: 'Deep Autophagy', description: 'Held a 16-hour fast — peak healing window reached.', icon: '🌟' },
  { id: 'first_kashay', name: 'Green Kashay', description: 'Logged your first Green Kashay (book\'s signature evening drink).', icon: '🍵' },
  { id: 'first_probiotic_milk', name: 'Gut Restorer', description: 'Logged your first Probiotic Milk — gut healing protocol started.', icon: '🥛' },
  { id: 'first_zero_carb_morning', name: 'Zero-Carb Morning', description: 'Logged your first Zero-Carb Morning — diabetic-friendly protocol activated.', icon: '🥗' },
  { id: 'sleep_window_7', name: 'Golden Sleep Initiate', description: 'Slept by 10 PM for 7 days in a row — hormonal repair window honored.', icon: '🌙' },
  { id: 'protocol_clean_10', name: 'Phase 1 Complete: Clean', description: '10 days of strict protocol — inflammatory inputs cleared, gut healing started.', icon: '🪷' },
  { id: 'protocol_heal_20', name: 'Phase 2 Complete: Heal', description: '20 days on protocol — insulin sensitivity returning, fat-burning is default.', icon: '🌿' },
  { id: 'protocol_maintain_30', name: 'Phase 3 Complete: Maintain', description: '30 days — Heal From The Root cycle complete. Time to plan the next.', icon: '🌳' },
  { id: 'first_lesson', name: 'Day 1 Lesson Read', description: 'Read your first daily lesson — root-cause learning begins.', icon: '📖' },
  { id: 'lessons_10', name: 'Pillar Foundation', description: 'Read 10 daily lessons — building your knowledge base.', icon: '🏛️' },
  { id: 'lessons_25', name: 'Half Way There', description: 'Read 25 of 50 lessons — true root-cause understanding forming.', icon: '🎓' },
  { id: 'lessons_all', name: 'Heal From The Root Graduate', description: 'Completed all 50 daily lessons. You now understand the protocol fully.', icon: '🏆' },
  { id: 'protocol_generated', name: 'Personal Protocol', description: 'Generated your first 30-day reversal protocol from lab values.', icon: '🩺' },
  { id: 'doctor_report_made', name: 'Bridge to Doctor', description: 'Generated your first Doctor Report PDF — connecting protocol to medical care.', icon: '👨‍⚕️' },
  { id: 'voice_log_first', name: 'Voice Logger', description: 'Logged a meal by voice — accessibility unlocked.', icon: '🎤' },
];

const ALL_ACHIEVEMENTS: Omit<Achievement, 'achievedOn'>[] = [
  ...GENERIC_ACHIEVEMENTS,
  ...PROTOCOL_ACHIEVEMENTS,
];

// Export the protocol IDs for use in App.tsx trigger logic
export const PROTOCOL_ACHIEVEMENT_IDS = PROTOCOL_ACHIEVEMENTS.map((a) => a.id);
export { PROTOCOL_ACHIEVEMENTS, GENERIC_ACHIEVEMENTS };


const Achievements: React.FC<AchievementsProps> = ({ achieved }) => {
  const achievedMap = new Map<string, Achievement>(achieved.map(a => [a.id, a]));
  const protocolUnlockedCount = PROTOCOL_ACHIEVEMENTS.filter((a) => achievedMap.has(a.id)).length;
  const genericUnlockedCount = GENERIC_ACHIEVEMENTS.filter((a) => achievedMap.has(a.id)).length;

  const renderGrid = (list: typeof ALL_ACHIEVEMENTS) => (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
      {list.map(achievement => {
        const isAchieved = achievedMap.has(achievement.id);
        const achievedData = achievedMap.get(achievement.id);
        return (
          <div
            key={achievement.id}
            className="group relative flex flex-col items-center p-4 bg-[#EDE7D9] dark:bg-slate-700/50 rounded-lg text-center transition-all duration-300"
          >
            <div className={`text-2xl sm:text-4xl transition-transform duration-300 ${isAchieved ? 'grayscale-0 group-hover:scale-110' : 'grayscale opacity-40'}`}>
              {achievement.icon}
            </div>
            <p className={`mt-2 text-xs font-bold ${isAchieved ? 'text-[#2D5A3D] dark:text-emerald-400' : 'text-[#7A9A82] dark:text-slate-500'}`}>
              {achievement.name}
            </p>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs px-3 py-2 bg-[#1A3D28] text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              <p className="font-semibold">{achievement.description}</p>
              {isAchieved && achievedData?.achievedOn && (
                <p className="text-[#C8E0CE] mt-1">
                  Achieved on: {new Date(achievedData.achievedOn).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
                </p>
              )}
              {!isAchieved && <p className="text-[#7A9A82] mt-1">Locked</p>}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="soft-ui-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg text-[#1A3D28] dark:text-slate-100">
            🪷 Heal From The Root Milestones
          </h3>
          <span className="text-xs font-bold text-[#2D5A3D] bg-[#E8F2EB] px-2 py-1 rounded-full">
            {protocolUnlockedCount} / {PROTOCOL_ACHIEVEMENTS.length}
          </span>
        </div>
        <p className="text-xs text-[#7A9A82] italic mb-4">
          Book-specific milestones — autophagy unlocks, phase completions, lesson progress.
        </p>
        {renderGrid(PROTOCOL_ACHIEVEMENTS)}
      </div>

      <div className="soft-ui-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg text-[#1A3D28] dark:text-slate-100">
            🏅 General Engagement
          </h3>
          <span className="text-xs font-bold text-[#2D5A3D] bg-[#EDE7D9] px-2 py-1 rounded-full">
            {genericUnlockedCount} / {GENERIC_ACHIEVEMENTS.length}
          </span>
        </div>
        {renderGrid(GENERIC_ACHIEVEMENTS)}
      </div>
    </div>
  );
};

export default Achievements;
