import React, { useState, useMemo } from 'react';
import { ChevronLeft, Footprints, Plus, Flame, Calendar } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { loadSteps, saveSteps, type StepEntry } from '../utils/multiPatientStorage';
import { loadRecentLogs } from '../utils/dailyLogStorage';

interface Props { navigateTo: (tab: string) => void; }

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _shLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _shLang === 'te';
const isKannadaUser = _shLang === 'kn';

const StepHabitTracker: React.FC<Props> = ({ navigateTo }) => {
  const [steps, setSteps] = useState<StepEntry[]>(loadSteps());
  const [stepsToday, setStepsToday] = useState('');
  const todayStr = new Date().toISOString().split('T')[0];

  const todayEntry = steps.find(s => s.date === todayStr);

  // Build 30-day step chart
  const last30 = useMemo(() => {
    const map = new Map<string, number>(steps.map(s => [s.date, s.steps]));
    const result: { date: string; steps: number; pct: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      const sv: number = map.get(ds) ?? 0;
      result.push({ date: ds, steps: sv, pct: Math.min(100, (sv / 10000) * 100) });
    }
    return result;
  }, [steps]);

  // Compliance streak — Sir's 10k mandate
  const stats = useMemo(() => {
    let streak = 0;
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      const entry = steps.find(s => s.date === ds);
      if (entry && entry.steps >= 10000) streak++;
      else if (i === 0) {} // today not yet → skip
      else streak = 0;
    }
    const total30Days = last30.reduce((sum, e) => sum + e.steps, 0);
    const avgDaily = total30Days / 30;
    const daysHit10k = last30.filter(e => e.steps >= 10000).length;
    return { streak, total30Days, avgDaily: Math.round(avgDaily), daysHit10k };
  }, [steps, last30]);

  // Habit streak from daily logs
  const habitStats = useMemo(() => {
    try {
      const logs = loadRecentLogs(30);
      const daysWith3Plus = logs.filter((l: any) => {
        if (!l) return false;
        const completed = Object.values(l).filter((v: any) => v === true || (typeof v === 'string' && v.length > 0));
        return completed.length >= 3;
      }).length;
      return { totalLoggedDays: logs.length, qualityLogs: daysWith3Plus };
    } catch { return { totalLoggedDays: 0, qualityLogs: 0 }; }
  }, []);

  const handleSaveSteps = () => {
    const num = parseInt(stepsToday, 10);
    if (isNaN(num) || num < 0) return;
    saveSteps({ date: todayStr, steps: num, source: 'manual' });
    setSteps(loadSteps());
    setStepsToday('');
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button onClick={() => navigateTo('features_hub')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]">
        <ChevronLeft className="h-4 w-4" /> Back to All Features
      </button>

      <Card className="bg-gradient-to-br from-[#E8F2EB] to-[#FDF3DC] border-[#EDE7D9]">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Footprints className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">Steps & Habit Streaks{isHindiUser ? ' · कदम + आदत' : isTeluguUser ? ' · అడుగులు + అలవాటు' : isKannadaUser ? ' · ಹೆಜ್ಜೆಗಳು + ಅಭ್ಯಾಸ' : ''}</p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#2D5A3D] to-[#C9963A] bg-clip-text text-transparent">
            10,000 Steps Daily
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">Sir's mandate: 5,000 morning + 5,000 evening · Track streaks · Build habits</p>
        </CardContent>
      </Card>

      {/* Quick log */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-sm font-bold text-[#1A3D28] mb-2">Today's Steps · {todayStr}</h3>
          <div className="flex items-center gap-2">
            <Input type="number" value={stepsToday} onChange={(e) => setStepsToday(e.target.value)}
              placeholder={todayEntry ? `Current: ${todayEntry.steps}` : 'e.g., 8500'} className="h-10 text-lg font-bold" />
            <Button onClick={handleSaveSteps} disabled={!stepsToday} className="bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">
              <Plus className="h-4 w-4 mr-1" /> Log Steps
            </Button>
          </div>
          {todayEntry && (
            <div className="mt-3">
              <div className="flex justify-between text-[12px] font-semibold text-[#7A7A7A] mb-1">
                <span>Progress to 10,000</span><span>{Math.round((todayEntry.steps / 10000) * 100)}%</span>
              </div>
              <div className="h-2 bg-[#EDE7D9] rounded-full overflow-hidden">
                <div className="h-full transition-all"
                  style={{
                    width: `${Math.min(100, (todayEntry.steps / 10000) * 100)}%`,
                    backgroundColor: todayEntry.steps >= 10000 ? '#2D5A3D' : todayEntry.steps >= 5000 ? '#C9963A' : '#7A7A7A'
                  }} />
              </div>
              {todayEntry.steps >= 10000 && <p className="text-xs text-[#2D5A3D] mt-2 font-bold">🎉 Daily goal reached!</p>}
              {todayEntry.steps < 10000 && todayEntry.steps >= 5000 && <p className="text-xs text-[#C9963A] mt-2">Half-way there! Aim for {10000 - todayEntry.steps} more steps today.</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Card className="bg-[#E8F2EB] border-[#EDE7D9]">
          <CardContent className="p-3 text-center">
            <Flame className="h-5 w-5 text-[#2D5A3D] mx-auto" />
            <p className="text-[12px] font-bold uppercase text-[#2D5A3D] mt-1">10k Streak</p>
            <p className="text-xl sm:text-2xl font-bold text-[#1A3D28]">{stats.streak}</p>
          </CardContent>
        </Card>
        <Card className="bg-[#FDF3DC] border-[#EDE7D9]">
          <CardContent className="p-3 text-center">
            <Footprints className="h-5 w-5 text-[#C9963A] mx-auto" />
            <p className="text-[12px] font-bold uppercase text-[#C9963A] mt-1">Avg Daily</p>
            <p className="text-xl sm:text-2xl font-bold text-[#1A3D28]">{stats.avgDaily.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-[#E8F2EB] border-[#EDE7D9]">
          <CardContent className="p-3 text-center">
            <Calendar className="h-5 w-5 text-[#2D5A3D] mx-auto" />
            <p className="text-[12px] font-bold uppercase text-[#2D5A3D] mt-1">Hit 10k (30d)</p>
            <p className="text-xl sm:text-2xl font-bold text-[#1A3D28]">{stats.daysHit10k}</p>
          </CardContent>
        </Card>
        <Card className="bg-[#FDF3DC] border-[#EDE7D9]">
          <CardContent className="p-3 text-center">
            <Calendar className="h-5 w-5 text-[#C9963A] mx-auto" />
            <p className="text-[12px] font-bold uppercase text-[#C9963A] mt-1">Total Steps</p>
            <p className="text-xl sm:text-2xl font-bold text-[#1A3D28]">{(stats.total30Days / 1000).toFixed(0)}k</p>
          </CardContent>
        </Card>
      </div>

      {/* 30-day heatmap */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-sm font-bold text-[#1A3D28] mb-2">30-Day Step Heatmap</h3>
          <div className="grid grid-cols-10 gap-1">
            {last30.map(day => {
              const isToday = day.date === todayStr;
              const color = day.steps >= 10000 ? '#2D5A3D' : day.steps >= 5000 ? '#C9963A' : day.steps > 0 ? '#7A7A7A' : '#EDE7D9';
              return (
                <div key={day.date}
                  className={`aspect-square rounded text-[12px] flex flex-col items-center justify-center font-bold text-white ${isToday ? 'ring-2 ring-[#2D5A3D]' : ''}`}
                  style={{ backgroundColor: color }}
                  title={`${day.date} · ${day.steps.toLocaleString()} steps`}>
                  <span>{day.steps > 0 ? `${(day.steps / 1000).toFixed(0)}k` : '·'}</span>
                </div>
              );
            })}
          </div>
          <div className="flex gap-3 mt-3 text-[12px]">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded inline-block" style={{ backgroundColor: '#2D5A3D' }} />
              ≥10,000 steps
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded inline-block" style={{ backgroundColor: '#C9963A' }} />
              5,000-9,999
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded inline-block" style={{ backgroundColor: '#7A7A7A' }} />
              1-4,999
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded inline-block bg-[#EDE7D9]" />
              No log
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Habit streaks from daily logs */}
      <Card className="bg-[#E8F2EB] border-[#EDE7D9]">
        <CardContent className="p-4">
          <h3 className="text-sm font-bold text-[#1A3D28] mb-2">Daily Log Compliance (30 days)</h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded p-2 text-center">
              <p className="text-[12px] font-bold text-[#2D5A3D]">Days logged</p>
              <p className="text-xl font-bold text-[#1A3D28] mt-0.5">{habitStats.totalLoggedDays}/30</p>
            </div>
            <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded p-2 text-center">
              <p className="text-[12px] font-bold text-[#2D5A3D]">Quality days (3+ items)</p>
              <p className="text-xl font-bold text-[#1A3D28] mt-0.5">{habitStats.qualityLogs}/30</p>
            </div>
          </div>
          <p className="text-[12px] italic text-[#4A4A4A] mt-2">
            Quality days = days where patient logged 3+ activities (meals, supplements, walks, etc.)
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
export default StepHabitTracker;
