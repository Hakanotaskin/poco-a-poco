import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { CURRICULUM_WORDS } from '../data/curriculum';
import {
  createDefaultState,
  exportAppStateJson,
  loadAppState,
  parseAppStateJson,
  saveAppState,
} from '../lib/storage';
import {
  getTodayIso,
  isDueWord,
  isWeakWord,
  recordDailyActivity,
  reviewWord,
  type ReviewQuality,
} from '../lib/srs';
import type { AppState, UserSettings, Word } from '../types/vocab';

interface AppContextValue {
  state: AppState;
  allWords: Word[];
  activeWords: Word[];
  weakWords: Word[];
  dueCount: number;
  highestEnabledUnit: number;
  today: string;
  todayReviewed: number;
  recordReview: (wordId: string, quality: ReviewQuality) => void;
  toggleUnit: (unit: number) => void;
  addCustomWord: (word: Omit<Word, 'id' | 'unit'>) => void;
  importCustomWords: (words: Word[]) => number;
  deleteCustomWord: (id: string) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  exportBackup: () => string;
  importBackup: (json: string) => boolean;
  resetAllProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const today = getTodayIso();

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        state.settings.theme === 'dark' ? '#131F24' : '#F7F9FA'
      );
    }
  }, [state.settings.theme]);

  const allWords = useMemo(
    () => [...CURRICULUM_WORDS, ...state.customWords],
    [state.customWords]
  );

  const activeWords = useMemo(() => {
    const unitSet = new Set(state.enabledUnits);
    return allWords.filter((w) => w.unit === 'custom' || unitSet.has(w.unit));
  }, [allWords, state.enabledUnits]);

  const weakWords = useMemo(
    () => activeWords.filter((w) => isWeakWord(state.progress[w.id])),
    [activeWords, state.progress]
  );

  const dueCount = useMemo(
    () => activeWords.filter((w) => isDueWord(state.progress[w.id], today)).length,
    [activeWords, state.progress, today]
  );

  const highestEnabledUnit = useMemo(() => {
    if (state.enabledUnits.length === 0) return 1;
    return Math.max(...state.enabledUnits);
  }, [state.enabledUnits]);

  const todayReviewed =
    state.streak.todayDate === today ? state.streak.todayReviewedCount : 0;

  const recordReview = useCallback((wordId: string, quality: ReviewQuality) => {
    const currentDay = getTodayIso();
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        [wordId]: reviewWord(prev.progress[wordId], wordId, quality, currentDay),
      },
      streak: recordDailyActivity(prev.streak, currentDay),
    }));
  }, []);

  const toggleUnit = useCallback((unit: number) => {
    setState((prev) => {
      const exists = prev.enabledUnits.includes(unit);
      if (exists && prev.enabledUnits.length === 1) {
        return prev; // Keep at least one unit active
      }
      const next = exists
        ? prev.enabledUnits.filter((u) => u !== unit)
        : [...prev.enabledUnits, unit].sort((a, b) => a - b);
      return { ...prev, enabledUnits: next };
    });
  }, []);

  const addCustomWord = useCallback((input: Omit<Word, 'id' | 'unit'>) => {
    const newWord: Word = {
      ...input,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      unit: 'custom',
    };
    setState((prev) => ({
      ...prev,
      customWords: [newWord, ...prev.customWords],
    }));
  }, []);

  const importCustomWords = useCallback((incoming: Word[]): number => {
    if (incoming.length === 0) return 0;
    let addedCount = 0;
    setState((prev) => {
      const existingKeys = new Set(
        [...CURRICULUM_WORDS, ...prev.customWords].map((w) => w.es.trim().toLowerCase())
      );
      const uniqueNew = incoming.filter((w) => {
        const key = w.es.trim().toLowerCase();
        if (existingKeys.has(key)) return false;
        existingKeys.add(key);
        return true;
      });
      addedCount = uniqueNew.length;
      if (uniqueNew.length === 0) return prev;
      return {
        ...prev,
        customWords: [...uniqueNew, ...prev.customWords],
      };
    });
    return addedCount;
  }, []);

  const deleteCustomWord = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customWords: prev.customWords.filter((w) => w.id !== id),
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const exportBackup = useCallback(() => exportAppStateJson(state), [state]);

  const importBackup = useCallback((json: string): boolean => {
    const parsed = parseAppStateJson(json);
    if (!parsed) return false;
    setState(parsed);
    return true;
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => ({
      ...createDefaultState(),
      settings: prev.settings,
      customWords: prev.customWords,
      enabledUnits: prev.enabledUnits,
    }));
  }, []);

  const value: AppContextValue = {
    state,
    allWords,
    activeWords,
    weakWords,
    dueCount,
    highestEnabledUnit,
    today,
    todayReviewed,
    recordReview,
    toggleUnit,
    addCustomWord,
    importCustomWords,
    deleteCustomWord,
    updateSettings,
    exportBackup,
    importBackup,
    resetAllProgress,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
