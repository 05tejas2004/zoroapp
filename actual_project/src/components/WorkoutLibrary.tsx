import React, { useState, useMemo } from 'react';
import { ChevronLeft, Dumbbell, Clock, MapPin, Sparkles, Play, CheckCircle2, Flame } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import {
  WORKOUT_TEMPLATES,
  WORKOUT_CATEGORIES,
  type WorkoutTemplate,
  type WorkoutCategory,
  type WorkoutLocation,
} from '../data/workoutTemplatesLibrary';
import { calculateCaloriesBurned } from '../data/metTable';
import { useAppContext } from './AppContext';

// ─────────────────────────────────────────────────────────────────────────────
// WorkoutLibrary — Static workout templates per Sir's book (NO AI · NO API).
// Replaces AI Workout Suggester. Templates filtered by patient profile.
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  navigateTo: (tab: string) => void;
}

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _wlLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _wlLang === 'te';
const isKannadaUser = _wlLang === 'kn';

const WorkoutLibrary: React.FC<Props> = ({ navigateTo }) => {
  const { userData } = useAppContext();
  const [activeCategory, setActiveCategory] = useState<WorkoutCategory | 'all'>('all');
  const [activeLocation, setActiveLocation] = useState<WorkoutLocation | 'all'>('all');
  const [maxDuration, setMaxDuration] = useState<number | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkoutTemplate | null>(null);

  const weightKg = parseFloat(userData.weight || '70') || 70;

  const filteredWorkouts = useMemo(() => {
    return WORKOUT_TEMPLATES.filter((w) => {
      if (activeCategory !== 'all' && w.category !== activeCategory) return false;
      if (activeLocation !== 'all' && w.location !== activeLocation && w.location !== 'anywhere') return false;
      if (maxDuration && w.durationMinutes > maxDuration) return false;
      return true;
    });
  }, [activeCategory, activeLocation, maxDuration]);

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button
        onClick={() => navigateTo('features_hub')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Features
      </button>

      {/* Hero */}
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#E8F2EB] to-[#FDF3DC]">
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Dumbbell className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
              Workout Library{isHindiUser ? ' · व्यायाम पुस्तकालय' : isTeluguUser ? ' · వ్యాయామ గ్రంథాలయం' : isKannadaUser ? ' · ವ್ಯಾಯಾಮ ಗ್ರಂಥಾಲಯ' : ''}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#2D5A3D] via-[#2D5A3D] to-[#C9963A] bg-clip-text text-transparent">
            Choose Your Workout
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            {WORKOUT_TEMPLATES.length} templates · filtered by your profile · no AI · ready to follow
          </p>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="space-y-2">
        {/* Category filter */}
        <div>
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#7A9A82] mb-1">Category</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full border ${
                activeCategory === 'all'
                  ? 'bg-[#2D5A3D] text-white border-[#2D5A3D]'
                  : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#D5CCB8] hover:bg-[#F7F3EC]'
              }`}
            >
              All ({WORKOUT_TEMPLATES.length})
            </button>
            {WORKOUT_CATEGORIES.map((c) => {
              const count = WORKOUT_TEMPLATES.filter((w) => w.category === c.id).length;
              if (count === 0) return null;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(c.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-full border ${
                    activeCategory === c.id
                      ? 'bg-[#2D5A3D] text-white border-[#2D5A3D]'
                      : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#D5CCB8] hover:bg-[#F7F3EC]'
                  }`}
                >
                  <span className="mr-1">{c.emoji}</span>
                  {c.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Location filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[12px] font-bold uppercase tracking-wider text-[#7A9A82]">Location:</span>
          {(['all', 'home', 'gym', 'outdoor'] as const).map((loc) => (
            <button
              key={loc}
              onClick={() => setActiveLocation(loc)}
              className={`px-2 py-1 text-[12px] font-semibold rounded border ${
                activeLocation === loc
                  ? 'bg-[#C9963A] text-white border-[#2D5A3D]'
                  : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#D5CCB8] hover:bg-[#F7F3EC]'
              }`}
            >
              {loc === 'all' ? 'Anywhere' : loc.charAt(0).toUpperCase() + loc.slice(1)}
            </button>
          ))}
          <span className="text-[12px] font-bold uppercase tracking-wider text-[#7A9A82] ml-2">Max time:</span>
          {[null, 15, 30, 45].map((d) => (
            <button
              key={String(d)}
              onClick={() => setMaxDuration(d)}
              className={`px-2 py-1 text-[12px] font-semibold rounded border ${
                maxDuration === d
                  ? 'bg-[#C9963A] text-white border-[#2D5A3D]'
                  : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#D5CCB8] hover:bg-[#F7F3EC]'
              }`}
            >
              {d === null ? 'Any' : `${d} min`}
            </button>
          ))}
        </div>
      </div>

      {/* Workout cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredWorkouts.map((w) => {
          const kcal = calculateCaloriesBurned(
            // Use average MET of exercises if no specific one
            5.0,
            weightKg,
            w.durationMinutes,
          );
          return (
            <Card
              key={w.id}
              onClick={() => setSelectedTemplate(w)}
              className="cursor-pointer hover:border-[#C8E0CE] hover:shadow-md transition-all"
            >
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start gap-3">
                  <div className="text-2xl sm:text-3xl shrink-0">{w.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[#1A3D28] text-sm leading-tight">{w.name}</h3>
                    {w.hindiName && <p className="text-[12px] italic text-[#2D5A3D] mt-0.5">{w.hindiName}</p>}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[12px]">
                  <span className="bg-[#FDF3DC] text-[#2D5A3D] font-bold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5">
                    <Clock className="h-2.5 w-2.5" />
                    {w.durationMinutes} min
                  </span>
                  <span className="bg-[#E8F2EB] text-[#1A3D28] font-bold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5">
                    <MapPin className="h-2.5 w-2.5" />
                    {w.location}
                  </span>
                  <span className="bg-[#FDF3DC] text-[#C9963A] font-bold px-1.5 py-0.5 rounded">
                    {w.difficulty}
                  </span>
                  <span className="bg-red-100 text-red-800 font-bold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5">
                    <Flame className="h-2.5 w-2.5" />
                    ~{kcal} kcal
                  </span>
                </div>

                <p className="text-[12px] text-[#2D5A3D]">
                  {w.exercises.length} exercises
                  {w.bestFor && (
                    <span className="text-[#2D5A3D] italic ml-1">· {w.bestFor[0]}</span>
                  )}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredWorkouts.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center text-[#7A9A82]">
            No workouts match these filters. Try clearing some filters.
          </CardContent>
        </Card>
      )}

      {/* Detail modal */}
      {selectedTemplate && (
        <WorkoutDetailModal
          workout={selectedTemplate}
          weightKg={weightKg}
          onClose={() => setSelectedTemplate(null)}
        />
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// WorkoutDetailModal — full workout with exercises + start button
// ─────────────────────────────────────────────────────────────────────────────

const WorkoutDetailModal: React.FC<{
  workout: WorkoutTemplate;
  weightKg: number;
  onClose: () => void;
}> = ({ workout, weightKg, onClose }) => {
  const totalKcal = calculateCaloriesBurned(5.0, weightKg, workout.durationMinutes);

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#F7F3EC] rounded-[20px] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-[#EDE7D9] sticky top-0 bg-[#F7F3EC] z-10">
          <div className="flex items-start gap-3">
            <div className="text-2xl sm:text-4xl">{workout.emoji}</div>
            <div className="flex-1">
              <h2 className="font-bold text-xl text-[#1A3D28]">{workout.name}</h2>
              {workout.hindiName && (
                <p className="text-sm italic text-[#2D5A3D]">{workout.hindiName}</p>
              )}
              <div className="flex gap-2 mt-2 text-[12px]">
                <span className="bg-[#FDF3DC] text-[#2D5A3D] font-bold px-2 py-0.5 rounded">
                  {workout.durationMinutes} min
                </span>
                <span className="bg-[#E8F2EB] text-[#1A3D28] font-bold px-2 py-0.5 rounded">
                  {workout.location}
                </span>
                <span className="bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded">
                  ~{totalKcal} kcal (for {weightKg}kg)
                </span>
              </div>
            </div>
            <button onClick={onClose} className="text-[#7A9A82] hover:text-[#2D5A3D] text-xl sm:text-2xl">×</button>
          </div>
        </div>

        <div className="p-5 space-y-3">
          {workout.note && (
            <div className="bg-[#FDF3DC] border border-[#FDF3DC] rounded-lg p-3">
              <p className="text-xs text-[#C9963A] italic">{workout.note}</p>
            </div>
          )}

          <div>
            <h3 className="text-sm font-bold text-[#2D5A3D] mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#C9963A]" />
              {workout.exercises.length}-Step Routine
            </h3>
            <ol className="space-y-2">
              {workout.exercises.map((ex, idx) => (
                <li key={idx} className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-lg p-3">
                  <div className="flex items-start gap-3">
                    <div className="text-xl sm:text-2xl shrink-0">{ex.emoji ?? '⚡'}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[12px] font-bold text-[#7A9A82]">Step {idx + 1}</span>
                        <h4 className="font-bold text-sm text-[#1A3D28]">{ex.name}</h4>
                        {ex.hindiName && (
                          <span className="text-[12px] italic text-[#2D5A3D]">({ex.hindiName})</span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[#2D5A3D] mt-1">{ex.prescription}</p>
                      {ex.cue && (
                        <p className="text-[12px] text-[#2D5A3D] italic mt-0.5">💡 {ex.cue}</p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {workout.contraindications && workout.contraindications.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-[12px] font-bold uppercase tracking-wider text-red-700 mb-1">
                ⚠️ Avoid if:
              </p>
              <p className="text-xs text-red-900">{workout.contraindications.join(' · ')}</p>
            </div>
          )}

          <button
            className="w-full bg-[#2D5A3D] hover:bg-[#1A3D28] text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2"
            onClick={onClose}
          >
            <Play className="h-4 w-4" />
            Start Workout (track in Daily Log)
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkoutLibrary;

