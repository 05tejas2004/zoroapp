import { useEffect, useState, useCallback } from 'react';
import { clearMasterKey } from '../utils/secureStorage';

const STORAGE_KEY = 'zoro:account:deletion';
const GRACE_PERIOD_DAYS = 30;

interface DeletionState {
  scheduledAt: string | null;
  willPurgeAt: string | null;
}

/**
 * 30-day soft-delete with grace period (DPDPA-compliant pattern).
 * On scheduling: stores timestamp; banner shows countdown.
 * On purge date: clearAllData() wipes localStorage on next app load.
 * User can cancel anytime during grace period.
 */
export function useAccountDeletion() {
  const [state, setState] = useState<DeletionState>(() => {
    if (typeof window === 'undefined') return { scheduledAt: null, willPurgeAt: null };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { scheduledAt: null, willPurgeAt: null };
      return JSON.parse(raw) as DeletionState;
    } catch {
      return { scheduledAt: null, willPurgeAt: null };
    }
  });

  // Persist
  useEffect(() => {
    try {
      if (state.scheduledAt) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [state]);

  // On mount, check if grace period has expired — if yes, hard purge
  useEffect(() => {
    if (!state.willPurgeAt) return;
    const purgeDate = new Date(state.willPurgeAt);
    if (new Date() >= purgeDate) {
      // Grace period over — wipe everything
      void clearAllData();
    }
  }, [state.willPurgeAt]);

  const scheduleDelete = useCallback(() => {
    const now = new Date();
    const purge = new Date(now);
    purge.setDate(purge.getDate() + GRACE_PERIOD_DAYS);
    setState({
      scheduledAt: now.toISOString(),
      willPurgeAt: purge.toISOString(),
    });
  }, []);

  const cancelDelete = useCallback(() => {
    setState({ scheduledAt: null, willPurgeAt: null });
  }, []);

  const isScheduled = state.scheduledAt !== null;

  // Days remaining until purge
  const daysRemaining = state.willPurgeAt
    ? Math.max(
        0,
        Math.ceil(
          (new Date(state.willPurgeAt).getTime() - new Date().getTime()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 0;

  return {
    isScheduled,
    scheduledAt: state.scheduledAt,
    willPurgeAt: state.willPurgeAt,
    daysRemaining,
    scheduleDelete,
    cancelDelete,
    gracePeriodDays: GRACE_PERIOD_DAYS,
  };
}

/** Wipe all Zoro data from localStorage AND the AES-GCM master key from IndexedDB. Used after grace period expires. R98-D (2026-05-28): added master-key cleanup for full DPDPA-compliant deletion. */
export async function clearAllData() {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('zoro:')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
    // Also clear health-service legacy keys (used by older healthService.ts)
    const legacy = ['userData', 'dailyLogs', 'reminders', 'savedPlans', 'achievements', 'healthData', 'fitnessData', 'googleHealthRecord_v3'];
    legacy.forEach(k => {
      try { localStorage.removeItem(k); } catch { /* ignore */ }
    });
    // Purge the AES-GCM master key from IndexedDB so encrypted backup files
    // cannot be decrypted if the browser profile is later reused or leaked.
    try { await clearMasterKey(); } catch { /* ignore — IndexedDB may be unavailable */ }
  } catch {
    // ignore
  }
}

/** Build a JSON export of all user data (for "Download my data") */
export function exportAllData(): Record<string, unknown> {
  const data: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    app: 'Zoro NutriDiet',
    note: 'This is a complete export of all data Zoro stores about you locally.',
  };

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      // Include zoro: keys + legacy app keys
      if (key.startsWith('zoro:') || ['userData', 'dailyLogs', 'reminders', 'savedPlans', 'achievements', 'healthData', 'fitnessData'].includes(key)) {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            // Try to parse JSON; fall back to raw string
            try {
              data[key] = JSON.parse(raw);
            } catch {
              data[key] = raw;
            }
          }
        } catch {
          // ignore individual key errors
        }
      }
    }
  } catch {
    // ignore
  }

  return data;
}
