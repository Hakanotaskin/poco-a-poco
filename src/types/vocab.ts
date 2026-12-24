export type PartOfSpeech = 'noun' | 'verb' | 'adj' | 'phrase' | 'other';

export interface VerbConjugation {
  yo: string;
  tu: string;
  el: string;
}

export interface Word {
  id: string;
  unit: number | 'custom';
  es: string;
  en: string;
  tr: string;
  pos: PartOfSpeech;
  gender?: 'm' | 'f';
  phonetic?: string;
  conjugation?: VerbConjugation;
  exampleEs: string;
  exampleEn: string;
  exampleTr: string;
  blankTarget?: string;
}

export interface UnitMeta {
  unit: number;
  title: string;
  titleTr: string;
  description: string;
  emoji: string;
}

export interface WordProgress {
  wordId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string; // YYYY-MM-DD
  correctCount: number;
  wrongCount: number;
  lastReviewedAt?: string;
}

export interface StreakState {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  todayReviewedCount: number;
  todayDate: string; // YYYY-MM-DD
  weekHistory: string[]; // YYYY-MM-DD dates active in recent days
}

export interface UserSettings {
  theme: 'dark' | 'light';
  accent: 'es-ES' | 'es-MX';
  showTurkishHints: boolean;
  soundEffects: boolean;
  micEnabled: boolean;
  dailyGoal: number;
}

export interface AppState {
  schemaVersion: number;
  enabledUnits: number[];
  customWords: Word[];
  progress: Record<string, WordProgress>;
  streak: StreakState;
  settings: UserSettings;
}
