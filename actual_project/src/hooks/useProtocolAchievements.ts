import React, { useEffect } from 'react';
import type { Achievement, DailyLogs } from '../types';
import { useReadLessons } from './useReadLessons';
import { useFastingWindow } from './useFastingWindow';
import { useStreak } from './useStreak';
import { PROTOCOL_ACHIEVEMENTS } from '../components/Achievements';
import { toLocalDateString } from '../utils/dateUtils';

interface UseProtocolAchievementsArgs {
  achievements: Achievement[];
  setAchievements: React.Dispatch<React.SetStateAction<Achievement[]>>;
  dailyLogs: DailyLogs;
}

// Watch for protocol milestones and auto-award achievements.
// Each milestone has a check function that returns true when it should fire.

export function useProtocolAchievements({ achievements, setAchievements, dailyLogs }: UseProtocolAchievementsArgs) {
  const { count: lessonsRead } = useReadLessons();
  const fast = useFastingWindow(dailyLogs);
  const { currentStreak, totalActiveDays } = useStreak(dailyLogs);

  useEffect(() => {
    const have = new Set(achievements.map((a) => a.id));
    const today = toLocalDateString() /* R73 H10 */;
    const newOnes: Achievement[] = [];

    const award = (id: string) => {
      const tmpl = PROTOCOL_ACHIEVEMENTS.find((a) => a.id === id);
      if (tmpl && !have.has(id)) {
        newOnes.push({ ...tmpl, achievedOn: today });
        have.add(id);
      }
    };

    // ─── Fasting milestones ───
    if (fast.isActive && fast.hours >= 14) award('first_fast_14h');
    if (fast.isActive && fast.hours >= 16) award('first_fast_16h');

    // ─── Lesson milestones ───
    if (lessonsRead >= 1) award('first_lesson');
    if (lessonsRead >= 10) award('lessons_10');
    if (lessonsRead >= 25) award('lessons_25');
    if (lessonsRead >= 50) award('lessons_all');

    // ─── Protocol phase completion (based on streak / active days) ───
    if (totalActiveDays >= 10) award('protocol_clean_10');
    if (totalActiveDays >= 20) award('protocol_heal_20');
    if (totalActiveDays >= 30) award('protocol_maintain_30');

    // ─── Food-based milestones (scan dailyLogs for signature foods) ───
    const allMealNames: string[] = [];
    for (const day of Object.keys(dailyLogs)) {
      const meals = dailyLogs[day];
      if (Array.isArray(meals)) {
        for (const meal of meals) {
          if (meal?.name) allMealNames.push(meal.name.toLowerCase());
        }
      }
    }
    if (allMealNames.some((n) => n.includes('green kashay') || n.includes('kashay'))) award('first_kashay');
    if (allMealNames.some((n) => n.includes('probiotic milk'))) award('first_probiotic_milk');
    if (allMealNames.some((n) => n.includes('zero-carb morning') || n.includes('zero carb morning'))) award('first_zero_carb_morning');

    // ─── Voice log milestone (description includes "Logged via voice") ───
    const allDescriptions: string[] = [];
    for (const day of Object.keys(dailyLogs)) {
      const meals = dailyLogs[day];
      if (Array.isArray(meals)) {
        for (const meal of meals) {
          if (meal?.description) allDescriptions.push(meal.description.toLowerCase());
        }
      }
    }
    if (allDescriptions.some((d) => d.includes('logged via voice'))) award('voice_log_first');

    // ─── Sleep window streak (proxy: 7+ day current streak) ───
    if (currentStreak >= 7) award('sleep_window_7');

    // ─── Apply ───
    if (newOnes.length > 0) {
      setAchievements((prev) => [...prev, ...newOnes]);
    }
  }, [achievements, setAchievements, dailyLogs, lessonsRead, fast.hours, fast.isActive, totalActiveDays, currentStreak]);
}

// Direct award helpers — call from action handlers (e.g., when user clicks "Generate Protocol")
export function awardAchievementIfMissing(
  achievements: Achievement[],
  setAchievements: React.Dispatch<React.SetStateAction<Achievement[]>>,
  id: string
) {
  if (achievements.some((a) => a.id === id)) return;
  const tmpl = PROTOCOL_ACHIEVEMENTS.find((a) => a.id === id);
  if (!tmpl) return;
  const today = toLocalDateString() /* R73 H10 */;
  setAchievements((prev) => [...prev, { ...tmpl, achievedOn: today }]);
}
