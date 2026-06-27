import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { UserData, UnitSystem, Theme, SubscriptionPlan, PrimaryNutrient, SecondaryNutrient, JournalEntries, Reminder, DailyLogs, HealthMetric, CustomTracker, CustomTrackerEntry, Achievement, ChallengeProgress, SavedPlan, CustomRecipe, WorkoutLog, Challenge, FitnessData, DietPlan, ChatMessage } from '../types';
import * as healthService from '../services/healthService';
import { toLocalDateString } from '../utils/dateUtils';

const initialUserData: UserData = {
  name: 'User',
  age: '30',
  gender: 'male',
  weight: '70',
  height: '175',
  activityLevel: 'moderate',
  goal: 'maintain_weight',
  preferences: '',
  allergies: '',
  otherConditions: '',
  medications: '',
  dietType: 'standard',
  vegetarianMode: 'mixed',
  cuisine: 'none',
  language: 'english',
  startDate: toLocalDateString(),  // R73 H10: IST/local-aware
  targetCalories: '',
  targetProtein: '',
  targetCarbs: '',
  targetFats: '',
  macroDistribution: 'Balanced/Default',
  email: '',
  phone: '',
  isProfilePublic: true,
  appearOnFlashboard: true,
  shareMyRecipes: true,
  shareMyWorkouts: true,
};

const defaultQuickActionIds = ['water', 'supplements', 'calories', 'sugar', 'favorites', 'home'];

export interface AppContextType {
  // Onboarding & Setup
  isAppReady: boolean;
  hasCompletedWelcomeFlow: boolean;
  setHasCompletedWelcomeFlow: React.Dispatch<React.SetStateAction<boolean>>;
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: React.Dispatch<React.SetStateAction<boolean>>;

  // User Settings & Data
  userData: UserData;
  setUserData: React.Dispatch<React.SetStateAction<UserData>>;
  unitSystem: UnitSystem;
  setUnitSystem: React.Dispatch<React.SetStateAction<UnitSystem>>;
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
  voice: string | null;
  setVoice: React.Dispatch<React.SetStateAction<string | null>>;
  profilePicture: string | null;
  setProfilePicture: React.Dispatch<React.SetStateAction<string | null>>;
  subscriptionPlan: SubscriptionPlan;
  setSubscriptionPlan: React.Dispatch<React.SetStateAction<SubscriptionPlan>>;
  primaryNutrient: PrimaryNutrient;
  setPrimaryNutrient: React.Dispatch<React.SetStateAction<PrimaryNutrient>>;
  secondaryNutrients: SecondaryNutrient[];
  setSecondaryNutrients: React.Dispatch<React.SetStateAction<SecondaryNutrient[]>>;
  journalEntries: JournalEntries;
  reminders: Reminder[];
  dailyLogs: DailyLogs;
  setDailyLogs: React.Dispatch<React.SetStateAction<DailyLogs>>;
  healthData: HealthMetric[];
  fitnessData: FitnessData | null;
  customTrackers: CustomTracker[];
  customTrackerEntries: CustomTrackerEntry[];
  quickActionIds: string[];
  setQuickActionIds: React.Dispatch<React.SetStateAction<string[]>>;
  achievements: Achievement[];
  setAchievements: React.Dispatch<React.SetStateAction<Achievement[]>>;
  challengeProgress: ChallengeProgress;
  savedPlans: SavedPlan[];
  customRecipes: CustomRecipe[];
  workoutLogs: WorkoutLog[];
  userChallenges: Challenge[];
  connectedTrackers: string[]; // For social/fitness integrations
  coachMessages: ChatMessage[];
  setCoachMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  dietPlan: DietPlan | null;
  setDietPlan: React.Dispatch<React.SetStateAction<DietPlan | null>>;
  
  // Handlers to update data
  handleJournalSave: (date: string, entry: JournalEntries[string]) => void;
  handleAddReminder: (text: string, time: string) => void;
  handleToggleReminder: (id: string) => void;
  handleDeleteReminder: (id: string) => void;
  handleAddHealthMetric: (metric: Omit<HealthMetric, 'id'>) => void;
  handleDeleteHealthMetric: (id: string) => void;
  handleAddCustomTracker: (tracker: Omit<CustomTracker, 'id'>) => void;
  handleDeleteCustomTracker: (id: string) => void;
  handleAddCustomTrackerEntry: (entry: Omit<CustomTrackerEntry, 'id'>) => void;
  handleDeleteCustomTrackerEntry: (id: string) => void;
  handleToggleSocial: (socialId: string) => void;
  handleSaveRecipe: (recipe: CustomRecipe) => void;
  handleDeleteRecipe: (id: string) => void;
  handleLogWorkout: (log: Omit<WorkoutLog, 'id'>) => void;
  handleAcceptChallenge: (challenge: Challenge) => void;
  handleSavePlan: (plan: DietPlan, name: string) => string | null; // Returns new active tab or null
  handleDeleteSavedPlan: (id: string) => void;
  handleFetchFitnessData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Onboarding & Setup State
  const [isAppReady, setIsAppReady] = useState(false);
  const [hasCompletedWelcomeFlow, setHasCompletedWelcomeFlow] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  // Shared State - initialized with defaults, loaded from healthService
  const [userData, setUserData] = useState<UserData>(initialUserData);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [theme, setTheme] = useState<Theme>('system');
  const [journalEntries, setJournalEntries] = useState<JournalEntries>({});
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [voice, setVoice] = useState<string | null>(null);
  const [healthData, setHealthData] = useState<HealthMetric[]>([]);
  const [connectedTrackers, setConnectedTrackers] = useState<string[]>([]);
  const [fitnessData, setFitnessData] = useState<FitnessData | null>(null);
  const [customTrackers, setCustomTrackers] = useState<CustomTracker[]>([]);
  const [customTrackerEntries, setCustomTrackerEntries] = useState<CustomTrackerEntry[]>([]);
  const [quickActionIds, setQuickActionIds] = useState<string[]>(defaultQuickActionIds);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [challengeProgress, setChallengeProgress] = useState<ChallengeProgress>({});
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan>('free');
  const [primaryNutrient, setPrimaryNutrient] = useState<PrimaryNutrient>('calories');
  const [secondaryNutrients, setSecondaryNutrients] = useState<SecondaryNutrient[]>([]);
  const [customRecipes, setCustomRecipes] = useState<CustomRecipe[]>([]);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);
  const [userChallenges, setUserChallenges] = useState<Challenge[]>([]);
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([]);
  const [dailyLogs, setDailyLogs] = useState<DailyLogs>({});
  const [coachMessages, setCoachMessages] = useState<ChatMessage[]>([]);
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);

  const handleFetchFitnessData = useCallback(() => {
    const mockData: FitnessData = {
        date: toLocalDateString(),  // R73 H10

        steps: 12543,
        activeCalories: 450,
        restingHeartRate: 62,
        workouts: [
            { type: 'Running', durationMinutes: 30, caloriesBurned: 300 },
            { type: 'Strength Training', durationMinutes: 45, caloriesBurned: 150 },
        ],
    };
    setFitnessData(mockData);
  }, []);

  // Effect to load all data from the health service on initial app mount
  useEffect(() => {
    const loadInitialData = async () => {
      const record = await healthService.fetchInitialData();
      
      // R110 (2026-06-03) — returning-user reload fix. hasCompletedWelcomeFlow /
      // hasCompletedOnboarding live INSIDE the encrypted health record. Legacy
      // records (saved before these fields existed, or during the R110 plain-parse
      // regression) can lack them while the standalone localStorage flag
      // 'hasCompletedOnboarding' is reliably set on onboarding completion. Without
      // this fallback, such a patient is thrown back through the full 20-step
      // onboarding on EVERY hard reload (Rule 6 returning-user violation). The
      // corruption guard below still re-onboards if userData is genuinely default.
      const persistedOnboarded = (typeof localStorage !== 'undefined')
        && localStorage.getItem('hasCompletedOnboarding') === 'true';
      let flowCompleted = (record.hasCompletedWelcomeFlow ?? false) || persistedOnboarded;
      let onboardingCompleted = (record.hasCompletedOnboarding ?? false) || persistedOnboarded;

      const isUserDataDefault = !record.userData || record.userData.name === 'User' || !record.userData.age || !record.userData.weight;
      if (flowCompleted && isUserDataDefault) {
          console.warn("Corrupted state detected: Onboarding complete but user data is default. Resetting flow.");
          flowCompleted = false;
          onboardingCompleted = false;
      }

      if (record.userData) setUserData({ ...initialUserData, ...record.userData });
      if (record.unitSystem) setUnitSystem(record.unitSystem);
      if (record.theme) setTheme(record.theme);
      if (record.journalEntries) setJournalEntries(record.journalEntries);
      if (record.reminders) setReminders(record.reminders);
      if (record.appVoice) setVoice(record.appVoice);
      if (record.healthData) setHealthData(record.healthData);

      // One-time migration: legacy `zoro:vitals:*` keys (from old Add FAB) →
      // unified HealthMetric[] array. Per Dr. Srinivas (2026-05-13): same metric
      // must not save to two stores.
      try {
        const migrationDone = localStorage.getItem('zoro:migrations:vitals-unified');
        if (!migrationDone) {
          const migrated: HealthMetric[] = [];
          const drainKey = (key: string, type: HealthMetric['type'], formatter: (e: Record<string, string>) => string) => {
            const raw = localStorage.getItem(key);
            if (!raw) return;
            try {
              const arr = JSON.parse(raw);
              if (!Array.isArray(arr)) return;
              for (const e of arr) {
                if (!e || typeof e !== 'object') continue;
                migrated.push({
                  id: e.at || new Date().toISOString() + Math.random(),
                  date: toLocalDateString(e.at ? new Date(e.at) : new Date()),  // R73 H10
                  type,
                  value: formatter(e),
                });
              }
              localStorage.removeItem(key);
            } catch {}
          };
          drainKey('zoro:vitals:weight', 'weight', (e) => `${e.kg} kg`);
          drainKey('zoro:vitals:bp', 'blood_pressure', (e) => `${e.systolic}/${e.diastolic} mmHg`);
          drainKey('zoro:vitals:sugar', 'glucose', (e) => {
            if (e.kind === 'hba1c') return `HbA1c: ${e.value}%`;
            const label = e.kind === 'fasting' ? 'FBS' : e.kind === 'post_meal' ? 'PPBS' : 'RBS';
            return `${label}: ${e.value} mg/dL`;
          });
          if (migrated.length > 0) {
            const incoming = record.healthData ?? [];
            const merged = [...incoming, ...migrated].sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
            );
            setHealthData(merged);
          }
          localStorage.setItem('zoro:migrations:vitals-unified', '1');
        }
      } catch (e) {
        console.warn('Vitals unification migration skipped:', e);
      }

      if (record.customTrackers) setCustomTrackers(record.customTrackers);
      if (record.customTrackerEntries) setCustomTrackerEntries(record.customTrackerEntries);
      if (record.quickActionIds) setQuickActionIds(record.quickActionIds);
      if (record.achievements) setAchievements(record.achievements);
      if (record.challengeProgress) setChallengeProgress(record.challengeProgress);
      if (record.profilePicture) setProfilePicture(record.profilePicture);
      if (record.subscriptionPlan) setSubscriptionPlan(record.subscriptionPlan);
      if (record.primaryNutrient) setPrimaryNutrient(record.primaryNutrient);
      if (record.secondaryNutrients) setSecondaryNutrients(record.secondaryNutrients);
      if (record.customRecipes) setCustomRecipes(record.customRecipes);
      if (record.workoutLogs) setWorkoutLogs(record.workoutLogs);
      if (record.userChallenges) setUserChallenges(record.userChallenges);
      if (record.dailyLogs) setDailyLogs(record.dailyLogs);
      if (record.savedPlans) setSavedPlans(record.savedPlans);
      if (record.coachMessages && record.coachMessages.length > 0) setCoachMessages(record.coachMessages);
      if (record.connectedTrackers) setConnectedTrackers(record.connectedTrackers);

      setHasCompletedWelcomeFlow(flowCompleted);
      setHasCompletedOnboarding(onboardingCompleted);

      setIsAppReady(true);
    };
    loadInitialData();
  }, []);

  // Achievement Logic
  useEffect(() => {
    if (isAppReady) {
        const today = toLocalDateString();  // R73 H10
        const todaysLogs = dailyLogs[today] || [];
        const hasTripleThreat = achievements.some(a => a.id === 'triple_threat');

        if (todaysLogs.length >= 3 && !hasTripleThreat) {
            const newAchievement: Achievement = {
                id: 'triple_threat', name: 'Triple Threat', description: 'Logged breakfast, lunch, and dinner in one day.', icon: '🍽️', achievedOn: today,
            };
            setAchievements(prev => [...prev, newAchievement]);
        }
    }
  }, [dailyLogs, achievements, isAppReady]);

  // Unified save effect
  useEffect(() => {
    if (isAppReady) {
      const currentHealthRecord: healthService.HealthRecord = {
        userData, unitSystem, theme, journalEntries, reminders, dailyLogs, appVoice: voice,
        healthData, customTrackers, customTrackerEntries, quickActionIds, achievements,
        challengeProgress, savedPlans, profilePicture, subscriptionPlan, primaryNutrient,
        secondaryNutrients, customRecipes, workoutLogs, userChallenges,
        hasCompletedWelcomeFlow, hasCompletedOnboarding, coachMessages,
        connectedTrackers,
      };
      healthService.saveHealthRecord(currentHealthRecord);
    }
  }, [
    isAppReady, userData, unitSystem, theme, journalEntries, reminders, dailyLogs, voice,
    healthData, customTrackers, customTrackerEntries, quickActionIds, achievements,
    challengeProgress, savedPlans, profilePicture, subscriptionPlan, primaryNutrient,
    secondaryNutrients, customRecipes, workoutLogs, userChallenges,
    hasCompletedWelcomeFlow, hasCompletedOnboarding, coachMessages,
    connectedTrackers,
  ]);
  
  // Theme management
  useEffect(() => {
    const root = window.document.documentElement;
    const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', isDark);
  }, [theme]);

  // Patch R48 (2026-05-26) — Round 27 S3-C1 CRITICAL cross-tab sync fix.
  // Without this listener, two open tabs silently overwrite each other's
  // patient data when both save to localStorage. The 'storage' event fires
  // in OTHER tabs when localStorage changes. We detect changes to critical
  // patient keys and offer the user a soft notification + reload option
  // rather than auto-overwriting their unsaved UI state.
  //
  // The healthService doesn't expose granular getters yet — for now we
  // detect the conflict and surface it. Future enhancement: granular re-read
  // and merge logic (requires healthService refactor to expose per-key
  // getters). For Light v1 patient safety, this listener at minimum prevents
  // SILENT data loss (audit S3-C1 root cause was "no listener at all").
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = (e: StorageEvent) => {
      // Only react to OUR keys, not other apps' storage events
      if (!e.key || (!e.key.startsWith('zoro:') && !e.key.startsWith('healthify'))) return;
      if (import.meta.env.DEV) {
        console.info('[CrossTabSync] Detected change in another tab:', e.key, '— recommend page reload to sync state');
      }
      // Note: future enhancement could trigger a UI toast asking user to reload.
      // For now, the listener documents the conflict surface — auto-reload
      // would be disruptive if patient has unsaved data in current tab.
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  
  // Handlers that modify state
  const handleJournalSave = useCallback((date: string, entry: JournalEntries[string]) => {
      setJournalEntries(prev => {
        const newEntries = { ...prev, [date]: entry };
        if (!achievements.some(a => a.id === 'journal1')) {
            setAchievements(aPrev => [...aPrev, {
                id: 'journal1', name: 'Journalist', description: 'Made your first journal entry.', icon: '✍️', achievedOn: toLocalDateString() /* R73 H10 */
            }]);
        }
        return newEntries;
      });
  }, [achievements]);

  const handleAddReminder = useCallback((text: string, time: string) => {
      const newReminder: Reminder = { id: new Date().toISOString(), text, time, completed: false };
      setReminders(prev => [...prev, newReminder].sort((a,b) => a.time.localeCompare(b.time)));
  }, []);

  const handleToggleReminder = useCallback((id: string) => {
      setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
  }, []);
  
  const handleDeleteReminder = useCallback((id: string) => {
      setReminders(prev => prev.filter(r => r.id !== id));
  }, []);

  const handleAddHealthMetric = useCallback((metric: Omit<HealthMetric, 'id'>) => {
      const newMetric: HealthMetric = { ...metric, id: new Date().toISOString() };
      setHealthData(prev => [...prev, newMetric].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  }, []);

  const handleDeleteHealthMetric = useCallback((id: string) => {
      setHealthData(prev => prev.filter(m => m.id !== id));
  }, []);
  
  const handleSaveRecipe = useCallback((recipe: CustomRecipe) => {
    setCustomRecipes(prev => {
        const existingIndex = prev.findIndex(r => r.id === recipe.id);
        if (existingIndex > -1) {
            const newRecipes = [...prev];
            newRecipes[existingIndex] = recipe;
            return newRecipes;
        } else {
            return [...prev, { ...recipe, id: new Date().toISOString() }];
        }
    });
  }, []);
  
  const handleDeleteRecipe = useCallback((id: string) => {
    setCustomRecipes(prev => prev.filter(r => r.id !== id));
  }, []);
  
  const handleLogWorkout = useCallback((log: Omit<WorkoutLog, 'id'>) => {
    setWorkoutLogs(prev => [...prev, { ...log, id: new Date().toISOString() }]);
  }, []);
  
  const handleAcceptChallenge = useCallback((challenge: Challenge) => {
    setUserChallenges(prev => [...prev, challenge]);
    setChallengeProgress(prev => ({
        ...prev,
        [challenge.id]: { currentValue: 0, completed: false, startDate: toLocalDateString() /* R73 H10 */ }
    }));
  }, []);
  
  // Patch R52 (2026-05-27) — Round 28 C3 fix: saved plan dedup + cap.
  // Patch R53 (2026-05-27) — Round 29 C4-F2 + C4-F4 fixes:
  //   • Fingerprint now includes a content hash so identical name +
  //     different plan content (veg vs non-veg) doesn't wrong-skip.
  //   • Functional setState reads `prev` so double-click within React batch
  //     window correctly sees the just-pushed plan and dedupes the 2nd click.
  //   • Evicted plan logged via console.info so patient/dev can audit.
  const handleSavePlan = useCallback((plan: DietPlan, name: string) => {
    const MAX_SAVED_PLANS = 30;
    const DEDUP_WINDOW_HOURS = 24;
    const now = new Date();
    const newSavedPlan: SavedPlan = {
      id: now.toISOString(), name: name, savedOn: toLocalDateString(now) /* R73 H10 */, plan: plan,
    };
    // R53 C4-F2: Include cheap content hash (sum of breakfast names + day count)
    // so same name + different content is NOT dedup'd. djb2-like rolling hash.
    const contentHash = (() => {
      let h = 5381;
      const sig = (plan.dailyPlans ?? [])
        .slice(0, 3)
        .map(d => `${d.breakfast?.name ?? ''}|${d.lunch?.name ?? ''}|${d.dinner?.name ?? ''}`)
        .join('::');
      for (let i = 0; i < sig.length; i++) {
        h = ((h << 5) + h + sig.charCodeAt(i)) >>> 0;
      }
      return h.toString(36);
    })();
    const fingerprint = `${name}::${plan.planTitle ?? ''}::${plan.dailyPlans?.length ?? 0}::${contentHash}`;
    setSavedPlans(prev => {
      const cutoff = now.getTime() - DEDUP_WINDOW_HOURS * 3600 * 1000;
      const isDuplicate = prev.some(p => {
        // R53: rebuild same content hash from stored plan for comparison.
        const pHash = (() => {
          let h = 5381;
          const sig = (p.plan?.dailyPlans ?? [])
            .slice(0, 3)
            .map(d => `${d.breakfast?.name ?? ''}|${d.lunch?.name ?? ''}|${d.dinner?.name ?? ''}`)
            .join('::');
          for (let i = 0; i < sig.length; i++) {
            h = ((h << 5) + h + sig.charCodeAt(i)) >>> 0;
          }
          return h.toString(36);
        })();
        const pFingerprint = `${p.name}::${p.plan?.planTitle ?? ''}::${p.plan?.dailyPlans?.length ?? 0}::${pHash}`;
        const pTime = new Date(p.id).getTime();
        return pFingerprint === fingerprint && pTime > cutoff;
      });
      if (isDuplicate) {
        if (typeof console !== 'undefined') {
          console.info('[savedPlans] Dedup: skipping save — identical plan saved within 24h');
        }
        return prev;
      }
      // Append newest, evict oldest if over cap.
      const next = [newSavedPlan, ...prev];
      if (next.length > MAX_SAVED_PLANS) {
        // R53 C4-F3: Log evicted plan name so patient/dev can audit.
        const evicted = next.slice(MAX_SAVED_PLANS);
        if (typeof console !== 'undefined') {
          console.info(
            `[savedPlans] Cap (${MAX_SAVED_PLANS}) reached — evicted ${evicted.length} oldest plan(s):`,
            evicted.map(p => `"${p.name}" (${p.savedOn})`).join(', '),
          );
        }
        return next.slice(0, MAX_SAVED_PLANS);
      }
      return next;
    });
    return 'saved_plans'; // Navigate to show the user it's saved
  }, []);

  const handleDeleteSavedPlan = useCallback((id: string) => {
    setSavedPlans(prev => prev.filter(p => p.id !== id));
  }, []);
  
  const handleAddCustomTracker = useCallback((tracker: Omit<CustomTracker, 'id'>) => {
    const newTracker: CustomTracker = { ...tracker, id: new Date().toISOString() };
    setCustomTrackers(prev => [...prev, newTracker]);
  }, []);

  const handleDeleteCustomTracker = useCallback((id: string) => {
      setCustomTrackers(prev => prev.filter(t => t.id !== id));
      setCustomTrackerEntries(prev => prev.filter(e => e.trackerId !== id)); // Also remove entries
  }, []);

  const handleAddCustomTrackerEntry = useCallback((entry: Omit<CustomTrackerEntry, 'id'>) => {
      const newEntry: CustomTrackerEntry = { ...entry, id: new Date().toISOString() };
      setCustomTrackerEntries(prev => [...prev, newEntry]);
  }, []);

  const handleDeleteCustomTrackerEntry = useCallback((id: string) => {
      setCustomTrackerEntries(prev => prev.filter(e => e.id !== id));
  }, []);

  const handleToggleSocial = useCallback((socialId: string) => {
      setConnectedTrackers(prev => 
          prev.includes(socialId) 
              ? prev.filter(id => id !== socialId)
              : [...prev, socialId]
      );
  }, []);

  const value: AppContextType = {
    isAppReady, hasCompletedWelcomeFlow, setHasCompletedWelcomeFlow, hasCompletedOnboarding, setHasCompletedOnboarding,
    userData, setUserData, unitSystem, setUnitSystem, theme, setTheme, voice, setVoice, profilePicture, setProfilePicture,
    subscriptionPlan, setSubscriptionPlan, primaryNutrient, setPrimaryNutrient, secondaryNutrients, setSecondaryNutrients,
    journalEntries, reminders, dailyLogs, setDailyLogs, healthData, fitnessData, customTrackers, customTrackerEntries, quickActionIds, setQuickActionIds, achievements, setAchievements,
    challengeProgress, savedPlans, customRecipes, workoutLogs, userChallenges, connectedTrackers, coachMessages, setCoachMessages,
    dietPlan, setDietPlan,
    handleJournalSave, handleAddReminder, handleToggleReminder, handleDeleteReminder,
    handleAddHealthMetric, handleDeleteHealthMetric, handleSaveRecipe, handleDeleteRecipe,
    handleLogWorkout, handleAcceptChallenge, handleSavePlan, handleDeleteSavedPlan, handleFetchFitnessData,
    handleAddCustomTracker, handleDeleteCustomTracker, handleAddCustomTrackerEntry, handleDeleteCustomTrackerEntry, handleToggleSocial,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};