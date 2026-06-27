// ─────────────────────────────────────────────────────────────────────────────
// tileSources — small read-only helpers that surface today's metrics from
// localStorage for the Dashboard tiles. These are intentionally lightweight:
// the full trackers (WaterTracker, SleepTracker, etc.) own the writes; tiles
// just read the latest value for display.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';

const todayKey = () => new Date().toISOString().split('T')[0];

// ─── Water tile data ────────────────────────────────────────────────────────
export function useWaterToday() {
  const [glasses, setGlasses] = useState<number>(0);
  const [mineralGlasses, setMineralGlasses] = useState<number>(0);

  useEffect(() => {
    const read = () => {
      try {
        const water = JSON.parse(localStorage.getItem('zoro:water:byDate') || '{}');
        setGlasses(water[todayKey()] || 0);
        const minerals = JSON.parse(localStorage.getItem('zoro:mineral_drops:byDate') || '{}');
        setMineralGlasses(minerals[todayKey()] || 0);
      } catch {
        /* ignore */
      }
    };
    read();
    // Refresh every 5s in case full tracker writes from a sheet
    const id = setInterval(read, 5_000);
    // Also listen for window focus
    const onFocus = () => read();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const addGlass = () => {
    try {
      const raw = JSON.parse(localStorage.getItem('zoro:water:byDate') || '{}');
      const key = todayKey();
      raw[key] = Math.min(20, (raw[key] || 0) + 1);
      localStorage.setItem('zoro:water:byDate', JSON.stringify(raw));
      setGlasses(raw[key]);
    } catch {
      /* ignore */
    }
  };

  return { glasses, mineralGlasses, addGlass };
}

// ─── Sleep tile data ────────────────────────────────────────────────────────
export function useSleepLastNight() {
  const [hours, setHours] = useState<number | null>(null);
  const [bedtime, setBedtime] = useState<string | null>(null);
  const [quality, setQuality] = useState<string | null>(null);

  useEffect(() => {
    const read = () => {
      try {
        const data = JSON.parse(localStorage.getItem('zoro:sleep:byDate') || '{}');
        // Patch R50 (2026-05-26) — Round 27 F9 fix: fallback to previous
        // valid entry when most-recent has hours=null. Prevents tile showing
        // "No sleep data" when patient accidentally cleared a field.
        const dates = Object.keys(data).sort().reverse();
        let foundValid = false;
        for (const date of dates) {
          const entry = data[date];
          if (entry && entry.hours != null) {
            setHours(entry.hours);
            setBedtime(entry.bedtime ?? null);
            setQuality(entry.quality ?? null);
            foundValid = true;
            break;
          }
        }
        if (!foundValid) {
          setHours(null);
          setBedtime(null);
          setQuality(null);
        }
      } catch {
        /* ignore */
      }
    };
    read();
    const id = setInterval(read, 5_000);
    const onFocus = () => read();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  return { hours, bedtime, quality };
}

// ─── Current organ from BiologicalClock data ────────────────────────────────
// 12 organ windows aligned with TCM + book repair times
export interface OrganNow {
  symbol: string;
  name: { en: string; hi: string };
  startHour: number;
  endHour: number;
  color: string;
}

const ORGANS: OrganNow[] = [
  { startHour: 23, endHour: 25, symbol: '💛', name: { en: 'Gallbladder', hi: 'पित्ताशय' }, color: '#3D7A52' },
  { startHour: 1, endHour: 3, symbol: '🍃', name: { en: 'Liver — Deep Repair', hi: 'Liver — गहरी मरम्मत' }, color: '#2D5A3D' },
  { startHour: 3, endHour: 5, symbol: '🫁', name: { en: 'Lung', hi: 'फेफड़े' }, color: '#3D7A52' },
  { startHour: 5, endHour: 7, symbol: '🌀', name: { en: 'Large Intestine', hi: 'बड़ी आँत' }, color: '#C9963A' },
  { startHour: 7, endHour: 9, symbol: '🥣', name: { en: 'Stomach', hi: 'पेट' }, color: '#C0392B' },
  { startHour: 9, endHour: 11, symbol: '🌾', name: { en: 'Spleen / Pancreas', hi: 'अग्न्याशय' }, color: '#C9963A' },
  { startHour: 11, endHour: 13, symbol: '❤️', name: { en: 'Heart', hi: 'हृदय' }, color: '#2D5A3D' },
  { startHour: 13, endHour: 15, symbol: '🌿', name: { en: 'Small Intestine', hi: 'छोटी आँत' }, color: '#3D7A52' },
  { startHour: 15, endHour: 17, symbol: '💧', name: { en: 'Bladder', hi: 'मूत्राशय' }, color: '#2D5A3D' },
  { startHour: 17, endHour: 19, symbol: '🫘', name: { en: 'Kidney', hi: 'गुर्दा' }, color: '#2D5A3D' },
  { startHour: 19, endHour: 21, symbol: '💗', name: { en: 'Pericardium', hi: 'हृदय आवरण' }, color: '#C9963A' },
  { startHour: 21, endHour: 23, symbol: '🔱', name: { en: 'Endocrine', hi: 'अंतःस्रावी' }, color: '#2D5A3D' },
];

export function useCurrentOrgan() {
  const [organ, setOrgan] = useState<OrganNow>(() => findOrgan(new Date().getHours() + new Date().getMinutes() / 60));

  useEffect(() => {
    const tick = () => {
      const h = new Date().getHours() + new Date().getMinutes() / 60;
      setOrgan(findOrgan(h));
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  return organ;
}

function findOrgan(hour: number): OrganNow {
  for (const o of ORGANS) {
    if (o.endHour > 24) {
      const end = o.endHour - 24;
      if (hour >= o.startHour || hour < end) return o;
    } else {
      if (hour >= o.startHour && hour < o.endHour) return o;
    }
  }
  return ORGANS[0];
}

// ─── Symptoms today (filledCount/total) ──────────────────────────────────────
export function useSymptomsToday() {
  const [filled, setFilled] = useState(0);
  const [total] = useState(8);

  useEffect(() => {
    const read = () => {
      try {
        const data = JSON.parse(localStorage.getItem('zoro:symptoms:byDate') || '{}');
        const today = data[todayKey()] || {};
        // Count keys with values (excluding "notes")
        const symptomKeys = ['energy', 'sleep_quality', 'digestion', 'brain_fog', 'cravings', 'joint_pain', 'mood', 'skin_clarity'];
        const f = symptomKeys.filter((k) => today[k] !== undefined).length;
        setFilled(f);
      } catch {
        /* ignore */
      }
    };
    read();
    const id = setInterval(read, 5_000);
    const onFocus = () => read();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  return { filled, total };
}
