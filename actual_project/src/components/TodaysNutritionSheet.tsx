import React, { useMemo } from 'react';
import {
  Flame, Apple, Drumstick, Droplet, CheckCircle2, Circle, AlertCircle,
  Mic, Camera, ScanBarcode, PenLine, ArrowRight, Utensils, Clock,
} from 'lucide-react';
import type { Meal } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// TodaysNutritionSheet — Hybrid summary + protocol-aligned meal view.
//
// Replaces the prior "tap Calories tile → goes straight to FoodLogger" mismatch.
// Now patient sees full day at-a-glance:
//   - Calorie ring + macro bars
//   - 4 meal slots (Breakfast / Lunch / Snack / Dinner) with protocol checks
//   - Quick-log chips (Voice / Photo / Barcode / Text)
//   - Link to Today's Diet plan
//
// Per Dr. Srinivas 2026-05-11: must show protocol adherence (not just MFP-style
// pure calorie tracking) — this is the moat over MFP/Healthify.
// ─────────────────────────────────────────────────────────────────────────────

interface TodaysNutritionSheetProps {
  meals: Meal[];                              // today's meals from dailyLogs
  calorieTarget: number;                       // user's daily kcal goal
  proteinTarget?: number;                      // optional, defaults to 110g
  carbsTarget?: number;                        // defaults to 120g (low-carb book pattern)
  fatTarget?: number;                          // defaults to 70g
  navigateTo: (tab: string) => void;
}

type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner';

interface SlotMeta {
  id: MealSlot;
  emoji: string;
  en: string;
  hi: string;
  windowHours: [number, number];               // expected hour range
  windowLabel: string;
  grainRule: 'zero' | 'twenty_percent';        // breakfast/dinner = zero; lunch = 20% millet
}

const SLOTS: SlotMeta[] = [
  { id: 'breakfast', emoji: '🌅', en: 'Breakfast', hi: 'नाश्ता',     windowHours: [6, 10], windowLabel: '7:30 AM Protein Window', grainRule: 'zero' },
  { id: 'lunch',     emoji: '🍽️', en: 'Lunch',     hi: 'दोपहर',      windowHours: [11, 14], windowLabel: 'Pitta Window 12:30 PM',     grainRule: 'twenty_percent' },
  { id: 'snack',     emoji: '🥜', en: 'Snack',     hi: 'नाश्ता',     windowHours: [15, 17], windowLabel: '4 PM',                     grainRule: 'zero' },
  { id: 'dinner',    emoji: '🌙', en: 'Dinner',    hi: 'रात्रिभोज',   windowHours: [18, 21], windowLabel: 'Zero-Grain · before 8 PM', grainRule: 'zero' },
];

// Detect which meal slot a logged meal belongs to (by timing field or default to breakfast)
function detectSlot(meal: Meal): MealSlot {
  const timing = (meal.timing || '').toLowerCase();
  if (/break|morn|nashta/.test(timing)) return 'breakfast';
  if (/lunch|noon|dop/.test(timing)) return 'lunch';
  if (/snack|tea|kashay|evening 4|3 pm|4 pm/.test(timing)) return 'snack';
  if (/dinner|night|raat/.test(timing)) return 'dinner';
  return 'breakfast';
}

// Check if a meal's description suggests a grain violation
function checkGrainAdherence(meal: Meal, slot: MealSlot): { ok: boolean; note?: string } {
  const desc = (meal.description + ' ' + meal.name + ' ' + (meal.ingredients || []).join(' ')).toLowerCase();
  const grainKeywords = ['rice', 'roti', 'chapati', 'bread', 'wheat', 'maida', 'oats', 'cereal', 'pasta'];
  const milletKeywords = ['millet', 'bajra', 'jowar', 'ragi', 'foxtail', 'kodo', 'barnyard'];

  const hasGrain = grainKeywords.some(k => desc.includes(k));
  const hasMillet = milletKeywords.some(k => desc.includes(k));

  if (slot === 'lunch') {
    if (hasGrain && !hasMillet) return { ok: false, note: 'Refined grain detected — use millet instead' };
    return { ok: true };
  }
  // Breakfast/Snack/Dinner: zero grain expected
  if (hasGrain || hasMillet) return { ok: false, note: 'Should be zero-grain at this slot' };
  return { ok: true };
}

const _tnsLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _tnsLang === 'hi';
const isTeluguUser: boolean = _tnsLang === 'te';
const isKannadaUser: boolean = _tnsLang === 'kn';

const TodaysNutritionSheet: React.FC<TodaysNutritionSheetProps> = ({
  meals,
  calorieTarget,
  proteinTarget = 110,
  carbsTarget = 120,
  fatTarget = 70,
  navigateTo,
}) => {
  const totals = useMemo(() => {
    return meals.reduce(
      (acc, m) => ({
        kcal: acc.kcal + (m.calories || 0),
        protein: acc.protein + (m.protein || 0),
        carbs: acc.carbs + (m.carbs || 0),
        fat: acc.fat + (m.fats || 0),
        fiber: acc.fiber + (m.fiber || 0),
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
    );
  }, [meals]);

  const remaining = Math.max(0, calorieTarget - totals.kcal);
  const calPct = Math.min(100, Math.round((totals.kcal / Math.max(1, calorieTarget)) * 100));
  const proteinPct = Math.min(100, Math.round((totals.protein / proteinTarget) * 100));
  const carbsPct = Math.min(100, Math.round((totals.carbs / carbsTarget) * 100));
  const fatPct = Math.min(100, Math.round((totals.fat / fatTarget) * 100));

  // Group meals by slot
  const mealsBySlot: Record<MealSlot, Meal[]> = useMemo(() => {
    const groups: Record<MealSlot, Meal[]> = { breakfast: [], lunch: [], snack: [], dinner: [] };
    for (const m of meals) groups[detectSlot(m)].push(m);
    return groups;
  }, [meals]);

  // SVG circular calorie gauge
  const ringSize = 130;
  const ringCx = ringSize / 2;
  const ringR = 52;
  const ringCirc = 2 * Math.PI * ringR;
  const ringFill = (calPct / 100) * ringCirc;

  return (
    <div className="space-y-4">
      {/* ─── Header: Calorie Ring + Macros ─────────────────────────── */}
      <div className="bg-gradient-to-br from-[#FDF3DC] via-[#F7F3EC] to-[#E8F2EB] rounded-[20px] p-4 border border-[#EDE7D9]">
        <div className="flex items-center gap-4">
          {/* Calorie ring */}
          <div className="shrink-0 relative">
            <svg width={ringSize} height={ringSize} viewBox={`0 0 ${ringSize} ${ringSize}`} aria-hidden>
              <circle cx={ringCx} cy={ringCx} r={ringR} fill="none" stroke="#EDE7D9" strokeWidth={10} />
              <circle
                cx={ringCx}
                cy={ringCx}
                r={ringR}
                fill="none"
                stroke="#C9963A"
                strokeWidth={10}
                strokeDasharray={`${ringFill} ${ringCirc - ringFill}`}
                strokeLinecap="round"
                transform={`rotate(-90 ${ringCx} ${ringCx})`}
              />
              <text x={ringCx} y={ringCx - 4} textAnchor="middle" fontSize="22" fontWeight="bold" fill="#1A1A1A">
                {Math.round(totals.kcal)}
              </text>
              <text x={ringCx} y={ringCx + 14} textAnchor="middle" fontSize="10" fill="#7A7A7A">
                of {calorieTarget}
              </text>
              <text x={ringCx} y={ringCx + 26} textAnchor="middle" fontSize="9" fill="#A8A8A8">
                kcal
              </text>
            </svg>
          </div>

          {/* Macro bars */}
          <div className="flex-1 space-y-2 text-[12px]">
            <MacroBar label="Carbs"   pct={carbsPct}   color="#C9963A" value={`${Math.round(totals.carbs)}g / ${carbsTarget}g`} />
            <MacroBar label="Fat"     pct={fatPct}     color="#2D5A3D" value={`${Math.round(totals.fat)}g / ${fatTarget}g`} />
            <MacroBar label="Protein" pct={proteinPct} color="#2D5A3D" value={`${Math.round(totals.protein)}g / ${proteinTarget}g`} />
            <div className="pt-1 mt-1 border-t border-[#EDE7D9] text-[12px] text-[#7A7A7A] flex items-center gap-1.5">
              <Flame className="h-2.5 w-2.5 text-[#C9963A]" />
              <span className="font-bold">{remaining} kcal</span>
              <span>remaining today</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Today's Meals · Protocol-Aligned ──────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-2 px-1">
          <Utensils className="h-3.5 w-3.5 text-[#2D5A3D]" />
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
            Today's Meals{isHindiUser ? ' · आज का भोजन' : isTeluguUser ? ' · ఈరోజు భోజనం' : isKannadaUser ? ' · ಇಂದಿನ ಊಟ' : ''}
          </p>
        </div>
        <div className="space-y-2">
          {SLOTS.map((slot) => {
            const slotMeals = mealsBySlot[slot.id];
            const isLogged = slotMeals.length > 0;
            const slotKcal = slotMeals.reduce((s, m) => s + (m.calories || 0), 0);
            const adherence = slotMeals.map(m => checkGrainAdherence(m, slot.id));
            const allOk = adherence.every(a => a.ok);

            return (
              <div
                key={slot.id}
                className={`rounded-[20px] border p-3 ${
                  isLogged
                    ? allOk
                      ? 'bg-[#E8F2EB]/60 border-[#EDE7D9]'
                      : 'bg-[#FDF3DC]/60 border-[#EDE7D9]'
                    : 'bg-[#F7F3EC] border-[#EDE7D9] border-dashed'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base" aria-hidden>{slot.emoji}</span>
                  <p className="text-[12px] font-bold text-[#1A3D28] flex-1">
                    {slot.en}
                    {isHindiUser && slot.hi !== slot.en ? <> · <span className="font-hindi">{slot.hi}</span></> : null}
                    {isTeluguUser ? <> · <span className="font-telugu">{slot.id === 'breakfast' ? 'అల్పాహారం' : slot.id === 'lunch' ? 'మధ్యాహ్న భోజనం' : slot.id === 'snack' ? 'స్నాక్' : 'రాత్రి భోజనం'}</span></> : null}
                    {isKannadaUser ? <> · <span className="font-kannada">{slot.id === 'breakfast' ? 'ಬೆಳಗಿನ ತಿಂಡಿ' : slot.id === 'lunch' ? 'ಮಧ್ಯಾಹ್ನದ ಊಟ' : slot.id === 'snack' ? 'ತಿಂಡಿ' : 'ರಾತ್ರಿಯ ಊಟ'}</span></> : null}
                  </p>
                  {isLogged && (
                    <span className="text-[12px] font-bold text-[#2D5A3D] bg-white/80 px-1.5 py-0.5 rounded-full">
                      {Math.round(slotKcal)} kcal
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-[#7A9A82] italic mb-2 flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5" />
                  {slot.windowLabel}
                </p>
                {isLogged ? (
                  <ul className="space-y-1">
                    {slotMeals.map((m, i) => (
                      <li key={i} className="flex items-start gap-2 text-[12px]">
                        {adherence[i].ok ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2D5A3D] mt-0.5 shrink-0" />
                        ) : (
                          <AlertCircle className="h-3.5 w-3.5 text-[#C9963A] mt-0.5 shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-[#1A3D28] font-semibold">{m.name || m.description.slice(0, 50)}</p>
                          {adherence[i].note && (
                            <p className="text-[12px] text-[#C9963A] italic">⚠ {adherence[i].note}</p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex items-center gap-2 text-[12px] text-[#7A9A82]">
                    <Circle className="h-3.5 w-3.5 text-[#C8E0CE]" />
                    <span>Not logged yet</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Quick Log Chips ──────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-2 px-1">
          <Apple className="h-3.5 w-3.5 text-[#C9963A]" />
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#C9963A]">
            Quick Log{isHindiUser ? ' · तेज़ी से log' : isTeluguUser ? ' · త్వరగా log' : isKannadaUser ? ' · ಬೇಗ log' : ''}
          </p>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <QuickChip icon={Mic}         label="Voice"   onClick={() => navigateTo('logger')} color="voice" />
          <QuickChip icon={Camera}      label="Photo"   onClick={() => navigateTo('logger')} color="photo" />
          <QuickChip icon={ScanBarcode} label="Barcode" onClick={() => navigateTo('logger')} color="barcode" />
          <QuickChip icon={PenLine}     label="Text"    onClick={() => navigateTo('logger')} color="text" />
        </div>
      </div>

      {/* ─── View Diet Plan Link ───────────────────────────────────── */}
      <button
        onClick={() => navigateTo('todays_diet')}
        className="w-full flex items-center justify-between gap-2 p-3 rounded-[20px] border-2 border-[#EDE7D9] bg-[#E8F2EB]/40 hover:bg-[#E8F2EB] transition-colors"
      >
        <div className="text-left">
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
            Today's Diet Plan
          </p>
          <p className="text-[12px] text-[#7A7A7A] italic">3 meals planned · swap or cook</p>
        </div>
        <ArrowRight className="h-4 w-4 text-[#2D5A3D]" />
      </button>
    </div>
  );
};

// ─── Helper components ───────────────────────────────────────────────────

const MacroBar: React.FC<{ label: string; pct: number; color: string; value: string }> = ({ label, pct, color, value }) => (
  <div>
    <div className="flex justify-between mb-0.5">
      <span className="text-[#2D5A3D] font-semibold">{label}</span>
      <span className="text-[#7A9A82] text-[12px]">{value}</span>
    </div>
    <div className="h-1.5 bg-white/70 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

const QuickChip: React.FC<{ icon: React.ComponentType<{ className?: string }>; label: string; onClick: () => void; color: 'voice' | 'photo' | 'barcode' | 'text' }> = ({ icon: Icon, label, onClick, color }) => {
  const colors = {
    voice: 'bg-[#E8F2EB] text-[#2D5A3D] border-[#EDE7D9] hover:bg-[#E8F2EB]/80',
    photo: 'bg-[#FDF3DC] text-[#C9963A] border-[#EDE7D9] hover:bg-[#FDF3DC]/80',
    barcode: 'bg-[#E8F2EB] text-[#3D7A52] border-[#EDE7D9] hover:bg-[#E8F2EB]/80',
    text: 'bg-[#FDF3DC] text-[#C9963A] border-[#EDE7D9] hover:bg-[#FDF3DC]/80',
  };
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1 p-3 rounded-[20px] border ${colors[color]} transition-all active:scale-[0.96]`}
    >
      <Icon className="h-4 w-4" />
      <span className="text-[12px] font-bold">{label}</span>
    </button>
  );
};

export default TodaysNutritionSheet;

