import {
  UserData,
  JournalEntries,
  Reminder,
  DailyLogs,
  HealthMetric,
  CustomTracker,
  CustomTrackerEntry,
  Achievement,
  ChallengeProgress,
  SavedPlan,
  CustomRecipe,
  WorkoutLog,
  Challenge,
  UnitSystem,
  SubscriptionPlan,
  Theme,
  PrimaryNutrient,
  SecondaryNutrient,
  ChatMessage
} from '../types';
import { getSecure, setSecure } from '../utils/secureStorage';


// A single interface to hold all data.
// This allows for atomic updates to localStorage, preventing race conditions.
export interface HealthRecord {
  userData: UserData;
  unitSystem: UnitSystem;
  theme: Theme;
  journalEntries: JournalEntries;
  reminders: Reminder[];
  dailyLogs: DailyLogs;
  appVoice: string | null;
  healthData: HealthMetric[];
  customTrackers: CustomTracker[];
  customTrackerEntries: CustomTrackerEntry[];
  quickActionIds: string[];
  achievements: Achievement[];
  challengeProgress: ChallengeProgress;
  savedPlans: SavedPlan[];
  profilePicture: string | null;
  subscriptionPlan: SubscriptionPlan;
  primaryNutrient: PrimaryNutrient;
  secondaryNutrients: SecondaryNutrient[];
  customRecipes: CustomRecipe[];
  workoutLogs: WorkoutLog[];
  userChallenges: Challenge[];
  hasCompletedWelcomeFlow: boolean;
  hasCompletedOnboarding: boolean;
  coachMessages: ChatMessage[];
  connectedTrackers: string[];
}

const HEALTH_RECORD_KEY = 'googleHealthRecord_v3'; // Version incremented to avoid conflicts with old data structure.

// --- API-like functions ---

// Loads the entire patient record on app boot. The record is stored ENCRYPTED
// (ENC: prefix via secureStorage). getSecure transparently handles BOTH the
// encrypted form (decrypt) AND any legacy plain-JSON record, returning {} as a
// fail-soft fallback only if decryption is genuinely impossible.
//
// REGRESSION FIX (2026-06-03, R110): this previously did a plain
// `JSON.parse(localStorage.getItem('googleHealthRecord_v3'))`. Because the record
// is stored as "ENC:..." (encrypted), that parse ALWAYS threw → caught → returned
// {} → the patient's ENTIRE saved state (userData, hasCompletedWelcomeFlow,
// hasCompletedOnboarding, dailyLogs, healthData …) failed to load on EVERY boot.
// Symptom: returning users were thrown back through the 20-step onboarding on any
// hard reload, and console was flooded with "Could not parse health record …
// Unexpected token 'E', ENC:…". Restored to the secureStorage read path that the
// matching encrypted save path always required.
export const fetchInitialData = async (): Promise<Partial<HealthRecord>> => {
    return await getSecure<Partial<HealthRecord>>(HEALTH_RECORD_KEY, {});
};

// Saves the entire application state in a single, atomic operation.
// This is the core fix to prevent all race conditions that were corrupting saved state.
export const saveHealthRecord = async (record: HealthRecord): Promise<void> => {
    // Persist ENCRYPTED (ENC: prefix) via secureStorage. This MUST match the
    // fetchInitialData getSecure read path — the R110 regression was caused by a
    // plain-JSON write/read pair operating on an encrypted store. setSecure
    // fail-softs to plain JSON only if Web Crypto is unavailable (old browser).
    await setSecure(HEALTH_RECORD_KEY, record);
};

// Patch R56 (2026-05-27) — Round 32 BP12-Gap12A fix:
// Comprehensive DPDPA Section 9(2)(a) right-to-erasure compliance.
// Original implementation only removed HEALTH_RECORD_KEY → encrypted PHI in
// other `zoro:*` keys + IndexedDB master key remained → technical violation.
// Now: (1) clear IndexedDB master key, (2) clear all zoro:* + googleHealth*
// localStorage keys, (3) clear any session-only flags.
export const resetAllData = async (): Promise<void> => {
    // 1. Clear IndexedDB AES-GCM master key — renders any orphaned ciphertext
    //    permanently inaccessible. Imported dynamically to avoid forcing
    //    secureStorage load on apps that never use it.
    try {
        const { clearMasterKey } = await import('../utils/secureStorage');
        await clearMasterKey();
    } catch {
        // secureStorage unavailable (old browser) — proceed with localStorage purge
    }

    // 2. Enumerate and remove ALL app-prefixed localStorage keys.
    //    Collect first (mutating during iteration is unsafe).
    try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (!key) continue;
            if (
                key.startsWith('zoro:') ||
                key.startsWith('zoro_') ||
                key.startsWith('googleHealth')
            ) {
                keysToRemove.push(key);
            }
        }
        keysToRemove.forEach(k => {
            try { localStorage.removeItem(k); } catch { /* ignore individual failures */ }
        });
    } catch {
        // Private mode / quota error — fall back to legacy single-key removal
        try { localStorage.removeItem(HEALTH_RECORD_KEY); } catch { /* ignore */ }
    }
};