// Patch R53 (2026-05-27) — Round 29 D8-F2 fix:
// 9 PM sleep window reminder (Sir's mandatory protocol element).
// Liver's deep repair window is 10 PM – 2 AM — patient must be asleep by 10 PM
// for the protocol's healing claims to hold. This banner fires daily between
// 9:00 PM – 9:30 PM and stays dismissable for one occurrence per day.
//
// Local-only: uses `setInterval` to check clock time, no Web Notifications API
// (Light v1 deliberately avoids the permission prompt complexity for v1).

import React, { useEffect, useState } from 'react';
import { Moon, X } from 'lucide-react';

const DISMISS_KEY_PREFIX = 'zoro:sleep_reminder_dismissed:';
const REMINDER_START_HOUR = 21;       // 9 PM
const REMINDER_END_HOUR = 21.5;       // 9:30 PM (30-min window)
const CHECK_INTERVAL_MS = 60 * 1000;  // every 1 min

const isWithinReminderWindow = (): boolean => {
  const now = new Date();
  const hourDecimal = now.getHours() + now.getMinutes() / 60;
  return hourDecimal >= REMINDER_START_HOUR && hourDecimal < REMINDER_END_HOUR;
};

const todayKey = () => {
  const d = new Date();
  return `${DISMISS_KEY_PREFIX}${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const SleepReminderBanner: React.FC = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () => {
      if (!isWithinReminderWindow()) {
        setShow(false);
        return;
      }
      // Check today's dismissal flag
      try {
        if (localStorage.getItem(todayKey()) === '1') {
          setShow(false);
          return;
        }
      } catch { /* private mode — fall through */ }
      setShow(true);
    };
    check();
    const id = setInterval(check, CHECK_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const handleDismiss = () => {
    try { localStorage.setItem(todayKey(), '1'); } catch { /* ignore */ }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      className="fixed bottom-20 left-2 right-2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:max-w-md z-40 bg-[#2D5A3D] text-white rounded-[20px] shadow-2xl p-4 animate-fade-in"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <Moon className="h-6 w-6 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1">
          <p className="font-bold text-sm uppercase tracking-wide">
            9 PM — Wind-down time
          </p>
          <p className="text-sm mt-1 opacity-95 leading-relaxed">
            Liver deep-repair window is 10 PM – 2 AM. Start wrapping up screens,
            dim lights, and prepare for sleep. Tonight's repair determines
            tomorrow's labs.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss sleep reminder for today"
          className="shrink-0 -mr-1 -mt-1 p-1.5 rounded-lg hover:bg-white/10 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default SleepReminderBanner;

