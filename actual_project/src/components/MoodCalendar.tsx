import React, { useState, useMemo } from 'react';
import { ChevronLeft, Smile, ChevronRight, Sparkles } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import {
  loadMoodLogs,
  saveMoodLog,
  getMoodForDate,
  MOOD_OPTIONS,
  type MoodLogEntry,
  type MoodValue,
} from '../utils/bodyMeasurementsStorage';

interface Props {
  navigateTo: (tab: string) => void;
}

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _mcLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _mcLang === 'te';
const isKannadaUser = _mcLang === 'kn';

const MoodCalendar: React.FC<Props> = ({ navigateTo }) => {
  const [entries, setEntries] = useState<MoodLogEntry[]>(loadMoodLogs());
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [draftMood, setDraftMood] = useState<MoodValue>('neutral');
  const [draftEnergy, setDraftEnergy] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [draftNotes, setDraftNotes] = useState('');

  // Build 30-day calendar grid
  const calendarDays = useMemo(() => {
    const today = new Date();
    const days: { date: string; mood?: MoodValue; energy?: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = entries.find((e) => e.date === dateStr);
      days.push({ date: dateStr, mood: entry?.mood, energy: entry?.energy });
    }
    return days;
  }, [entries]);

  // Stats
  const stats = useMemo(() => {
    const counts: Record<MoodValue, number> = {
      excellent: 0,
      good: 0,
      neutral: 0,
      low: 0,
      very_low: 0,
    };
    let totalEnergy = 0;
    let energyCount = 0;
    for (const e of entries.slice(0, 30)) {
      counts[e.mood]++;
      totalEnergy += e.energy;
      energyCount++;
    }
    const avgEnergy = energyCount > 0 ? totalEnergy / energyCount : 0;
    return { counts, avgEnergy, total: energyCount };
  }, [entries]);

  // Load existing entry for selected date into form
  React.useEffect(() => {
    const existing = getMoodForDate(selectedDate);
    if (existing) {
      setDraftMood(existing.mood);
      setDraftEnergy(existing.energy);
      setDraftNotes(existing.notes ?? '');
    } else {
      setDraftMood('neutral');
      setDraftEnergy(3);
      setDraftNotes('');
    }
  }, [selectedDate]);

  const handleSave = () => {
    saveMoodLog({
      date: selectedDate,
      mood: draftMood,
      energy: draftEnergy,
      notes: draftNotes || undefined,
    });
    setEntries(loadMoodLogs());
  };

  const getMoodColor = (mood?: MoodValue): string => {
    if (!mood) return '#EDE7D9'; // cream-dark (empty)
    const opt = MOOD_OPTIONS.find((o) => o.value === mood);
    return opt?.color ?? '#EDE7D9';
  };

  const getMoodEmoji = (mood?: MoodValue): string => {
    if (!mood) return '';
    return MOOD_OPTIONS.find((o) => o.value === mood)?.emoji ?? '';
  };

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
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#F7F3EC] via-[#FDF3DC] to-yellow-50">
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Smile className="h-4 w-4 text-red-700" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-red-800">
              Mood Calendar{isHindiUser ? ' · मनोदशा कैलेंडर' : isTeluguUser ? ' · మనోభావ Calendar' : isKannadaUser ? ' · ಮನಸ್ಥಿತಿ Calendar' : ''}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#C9963A] bg-clip-text text-transparent">
            30-Day Mood Pattern
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Track daily · spot patterns · mood ↔ food ↔ sleep ↔ stress correlations
          </p>
        </CardContent>
      </Card>

      {/* 30-day calendar heatmap */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-sm font-bold text-[#1A3D28] mb-3">Last 30 days</h3>
          <div className="grid grid-cols-10 gap-1.5">
            {calendarDays.map((day) => {
              const d = new Date(day.date);
              const dayNum = d.getDate();
              const isToday = day.date === new Date().toISOString().split('T')[0];
              const isSelected = day.date === selectedDate;
              return (
                <button
                  key={day.date}
                  onClick={() => setSelectedDate(day.date)}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center text-[12px] font-bold transition-all ${
                    isSelected ? 'ring-2 ring-[#2D5A3D] ring-offset-1' : ''
                  } ${isToday ? 'ring-2 ring-[#2D5A3D]' : ''}`}
                  style={{ backgroundColor: getMoodColor(day.mood) }}
                  title={`${day.date} · ${day.mood ?? 'no log'}`}
                >
                  <span className="text-base leading-none">{getMoodEmoji(day.mood)}</span>
                  <span className="text-[12px] mt-0.5 opacity-70">{dayNum}</span>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-2 mt-3">
            {MOOD_OPTIONS.map((opt) => (
              <span key={opt.value} className="flex items-center gap-1 text-[12px]">
                <span
                  className="w-3 h-3 rounded inline-block"
                  style={{ backgroundColor: opt.color }}
                />
                {opt.emoji} {opt.label}
              </span>
            ))}
            <span className="flex items-center gap-1 text-[12px]">
              <span className="w-3 h-3 rounded inline-block bg-[#EDE7D9]" />
              ⚪ No log
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Mood entry for selected date */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#1A3D28]">
            Log mood for {selectedDate}
            {selectedDate === new Date().toISOString().split('T')[0] && (
              <span className="text-[#2D5A3D] ml-1 text-xs">(Today)</span>
            )}
          </h3>

          <div>
            <p className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1">How are you feeling?</p>
            <div className="grid grid-cols-5 gap-2">
              {MOOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDraftMood(opt.value)}
                  className={`p-3 rounded-lg text-center transition-all ${
                    draftMood === opt.value
                      ? 'ring-2 ring-[#2D5A3D] ring-offset-1 scale-110'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: opt.color + '33' }}
                >
                  <div className="text-2xl sm:text-3xl">{opt.emoji}</div>
                  <p className="text-[12px] font-bold mt-1 text-[#2D5A3D]">{opt.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1">Energy level (1-5)</p>
            <div className="grid grid-cols-5 gap-2">
              {([1, 2, 3, 4, 5] as const).map((e) => (
                <button
                  key={e}
                  onClick={() => setDraftEnergy(e)}
                  className={`p-2 rounded text-center text-sm font-bold ${
                    draftEnergy === e
                      ? 'bg-[#2D5A3D] text-white'
                      : 'bg-[#F7F3EC] border border-[#D5CCB8] hover:bg-[#F7F3EC] text-[#2D5A3D]'
                  }`}
                >
                  {'⚡'.repeat(e)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1">Notes (optional)</p>
            <Input
              type="text"
              value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              placeholder="What's happening? Triggers? Wins?"
              className="h-9 text-sm"
            />
          </div>

          <Button
            onClick={handleSave}
            className="w-full bg-[#2D5A3D] hover:bg-[#1A3D28] text-white"
          >
            <Sparkles className="h-3 w-3 mr-1" />
            Save Mood for {selectedDate}
          </Button>
        </CardContent>
      </Card>

      {/* Stats */}
      {stats.total > 0 && (
        <Card className="bg-[#E8F2EB] border-[#E8F2EB]">
          <CardContent className="p-4">
            <h3 className="text-sm font-bold text-[#1A3D28] mb-2">30-day patterns</h3>
            <div className="grid grid-cols-5 gap-2">
              {MOOD_OPTIONS.map((opt) => (
                <div key={opt.value} className="bg-[#F7F3EC] border border-[#E8F2EB] rounded p-2 text-center">
                  <div className="text-xl">{opt.emoji}</div>
                  <p className="text-[12px] font-bold text-[#2D5A3D] mt-0.5">{opt.label}</p>
                  <p className="text-lg font-bold mt-0.5" style={{ color: opt.color }}>
                    {stats.counts[opt.value]}
                  </p>
                  <p className="text-[12px] text-[#7A9A82]">
                    {stats.total > 0 ? `${Math.round((100 * stats.counts[opt.value]) / stats.total)}%` : ''}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#1A3D28] mt-3 text-center">
              ⚡ Avg energy: <span className="font-bold">{stats.avgEnergy.toFixed(1)}/5</span> over {stats.total} logged days
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MoodCalendar;

