import React, { useMemo } from 'react';
import { X, Bell, ArrowRight, CalendarDays, BookOpen, Droplet, Stethoscope, AlertCircle, Sparkles } from 'lucide-react';
import { useAppContext } from './AppContext';

// 24h "HH:MM" → 12h "h:MM AM/PM" (Patch R16, 2026-05-25)
function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hh, mm] = time24.split(':');
  const hour = parseInt(hh, 10);
  if (isNaN(hour)) return time24;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${hour12}:${mm} ${period}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// NotificationsPanel — Slide-down panel from the bell icon in the header.
//
// Aggregates from existing app state (read-only, no new state needed):
//   - Today's protocol reminders that are due / upcoming
//   - New Daily Lesson available
//   - Weekly Snapshot ready (every 7 days)
//   - Cleanse day reminder (if applicable)
// Each notification tap navigates to relevant screen.
//
// Per Dr. Srinivas (2026-05-12): bell was dead, now functional.
// ─────────────────────────────────────────────────────────────────────────────

interface NotificationsPanelProps {
  open: boolean;
  onClose: () => void;
  navigateTo: (tab: string) => void;
}

interface Notification {
  id: string;
  emoji: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  time?: string;
  urgent?: boolean;
  action: { label: string; tab: string };
}

const _npLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _npLang === 'hi';
const isTeluguUser: boolean = _npLang === 'te';
const isKannadaUser: boolean = _npLang === 'kn';

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ open, onClose, navigateTo }) => {
  const { reminders } = useAppContext();

  const notifications: Notification[] = useMemo(() => {
    const list: Notification[] = [];
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    // ─── Today's reminders that are due / upcoming within next 4 hours ──
    if (reminders && reminders.length > 0) {
      for (const r of reminders.slice(0, 3)) {
        const time = (r as { time?: string }).time;
        if (!time) continue;
        const [hStr, mStr] = String(time).split(':');
        const reminderMinutes = parseInt(hStr, 10) * 60 + parseInt(mStr, 10);
        const diff = reminderMinutes - nowMinutes;
        if (diff >= -30 && diff <= 240) {
          // Due in last 30 min or within next 4 hours
          list.push({
            id: `reminder-${(r as { id?: string }).id ?? Math.random()}`,
            emoji: '🔔',
            icon: Bell,
            title: (r as { text?: string }).text ?? 'Protocol reminder',
            subtitle: diff <= 0 ? `Due now · ${formatTime12h(time)}` : `Due in ${Math.round(diff)} min · ${formatTime12h(time)}`,
            time,
            urgent: diff <= 0 && diff >= -30,
            action: { label: 'Open Reminders', tab: 'reminders' },
          });
        }
      }
    }

    // ─── New Daily Lesson available (1 per day) ─────────────────────────
    const lastReadIso = (() => {
      try {
        return localStorage.getItem('zoro:lessons:lastReadIso');
      } catch {
        return null;
      }
    })();
    const todayIso = now.toISOString().split('T')[0];
    if (!lastReadIso || lastReadIso !== todayIso) {
      list.push({
        id: 'daily-lesson',
        emoji: '📚',
        icon: BookOpen,
        title: "Today's Lesson is ready",
        subtitle: 'New myth-vs-reality from the book',
        action: { label: 'Read now', tab: 'lessons' },
      });
    }

    // ─── Weekly Snapshot ready (every Sunday at 8 AM) ───────────────────
    const dayOfWeek = now.getDay(); // 0 = Sunday
    if (dayOfWeek === 0 && now.getHours() >= 8) {
      const lastReportSeen = (() => {
        try {
          return localStorage.getItem('zoro:aiReport:lastSeenIso');
        } catch {
          return null;
        }
      })();
      if (lastReportSeen !== todayIso) {
        list.push({
          id: 'weekly-snapshot',
          emoji: '📊',
          icon: Sparkles,
          title: 'Weekly Snapshot ready',
          subtitle: 'Review your last 7 days',
          action: { label: 'View Snapshot', tab: 'monitor' },
        });
      }
    }

    // ─── Cleanse day reminder (if patient is in protocol Day 25/32/50/60/75) ──
    const startDateIso = (() => {
      try {
        const userData = JSON.parse(localStorage.getItem('zoro:userData') || '{}');
        return userData.startDate as string | undefined;
      } catch {
        return undefined;
      }
    })();
    if (startDateIso) {
      const start = new Date(startDateIso);
      const dayNum = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      const cleanseDays = [25, 32, 50, 60, 75];
      if (cleanseDays.includes(dayNum)) {
        list.push({
          id: `cleanse-day-${dayNum}`,
          emoji: '🩺',
          icon: Stethoscope,
          title: `Day ${dayNum}: Supervised Cleanse Day`,
          subtitle: 'Read protocol — coordinate with physician',
          urgent: true,
          action: { label: 'View Cleanse Info', tab: 'cleanse_education' },
        });
      }
    }

    return list;
  }, [reminders]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 backdrop-blur-sm pt-12 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-title"
    >
      <div
        className="bg-[#F7F3EC] rounded-[20px] shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-[#EDE7D9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#2D5A3D]" />
            <h2 id="notifications-title" className="font-display text-lg font-bold text-[#1A3D28]">
              Notifications
            </h2>
            {notifications.length > 0 && (
              <span className="text-[12px] font-bold bg-[#E8F2EB] text-[#1A3D28] px-2 py-0.5 rounded-full">
                {notifications.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="h-8 w-8 rounded-full bg-[#EDE7D9] flex items-center justify-center hover:bg-[#EDE7D9]"
          >
            <X className="h-4 w-4 text-[#2D5A3D]" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          {notifications.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="h-10 w-10 text-[#C8E0CE] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#2D5A3D]">All caught up</p>
              <p className="text-xs text-[#7A9A82] italic mt-1">
                No new notifications{isHindiUser ? ' · सब ठीक है' : isTeluguUser ? ' · అన్నీ సరిగ్గా ఉన్నాయి' : isKannadaUser ? ' · ಎಲ್ಲವೂ ಸರಿಯಾಗಿದೆ' : ''}
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {notifications.map((n) => {
                const Icon = n.icon;
                return (
                  <li key={n.id}>
                    <button
                      onClick={() => {
                        navigateTo(n.action.tab);
                        // Mark lesson as seen if it's the lesson notification
                        if (n.id === 'daily-lesson') {
                          try {
                            const todayIso = new Date().toISOString().split('T')[0];
                            localStorage.setItem('zoro:lessons:lastReadIso', todayIso);
                          } catch {}
                        }
                        if (n.id === 'ai-weekly') {
                          try {
                            const todayIso = new Date().toISOString().split('T')[0];
                            localStorage.setItem('zoro:aiReport:lastSeenIso', todayIso);
                          } catch {}
                        }
                        onClose();
                      }}
                      className={`w-full text-left flex items-start gap-3 p-3 rounded-[20px] border transition-all hover:shadow-sm active:scale-[0.99] ${
                        n.urgent
                          ? 'bg-red-50 border-red-200'
                          : 'bg-[#F7F3EC] border-[#EDE7D9] hover:bg-[#EDE7D9]'
                      }`}
                    >
                      <div
                        className={`shrink-0 h-9 w-9 rounded-[20px] flex items-center justify-center text-base ${
                          n.urgent ? 'bg-red-100' : 'bg-[#F7F3EC]'
                        }`}
                        aria-hidden
                      >
                        {n.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold leading-tight ${n.urgent ? 'text-red-900' : 'text-[#1A3D28]'}`}>
                          {n.title}
                        </p>
                        <p className={`text-[12px] mt-0.5 ${n.urgent ? 'text-red-700' : 'text-[#2D5A3D]'}`}>
                          {n.subtitle}
                        </p>
                        <div className="flex items-center gap-1 mt-1.5 text-[12px] font-bold text-[#2D5A3D]">
                          {n.action.label}
                          <ArrowRight className="h-2.5 w-2.5" />
                        </div>
                      </div>
                      {n.urgent && (
                        <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider bg-red-600 text-white">
                          Urgent
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t border-[#EDE7D9] bg-[#F7F3EC] px-4 py-2.5">
            <p className="text-[12px] text-[#7A9A82] italic text-center">
              Tap any notification to open{isHindiUser ? ' · आगे की कार्रवाई के लिए tap करें' : isTeluguUser ? ' · తెరవడానికి tap చేయండి' : isKannadaUser ? ' · ತೆರೆಯಲು tap ಮಾಡಿ' : ''}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPanel;

