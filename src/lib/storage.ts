import type { AppState, Word } from '../types/vocab';

export const STORAGE_KEY = 'duo-espanol:state:v1';
export const SCHEMA_VERSION = 1;

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultState(): AppState {
  const today = todayIso();
  return {
    schemaVersion: SCHEMA_VERSION,
    enabledUnits: [1, 2, 3, 4, 5, 6, 7, 8],
    customWords: [],
    progress: {},
    streak: {
      currentStreak: 0,
      bestStreak: 0,
      lastActiveDate: null,
      todayReviewedCount: 0,
      todayDate: today,
      weekHistory: [],
    },
    settings: {
      theme: 'dark',
      accent: 'es-ES',
      showTurkishHints: true,
      soundEffects: true,
      micEnabled: true,
      dailyGoal: 15,
    },
  };
}

function mergeWithDefaults(parsed: unknown): AppState | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const obj = parsed as Partial<AppState>;
  const defaults = createDefaultState();

  const enabledUnits = Array.isArray(obj.enabledUnits)
    ? obj.enabledUnits.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 10)
    : defaults.enabledUnits;

  const customWords = Array.isArray(obj.customWords)
    ? obj.customWords.filter(
        (w): w is Word =>
          Boolean(w && typeof w === 'object' && typeof w.id === 'string' && typeof w.es === 'string')
      )
    : defaults.customWords;

  return {
    schemaVersion: SCHEMA_VERSION,
    enabledUnits: enabledUnits.length > 0 ? enabledUnits : defaults.enabledUnits,
    customWords,
    progress:
      obj.progress && typeof obj.progress === 'object' ? obj.progress : defaults.progress,
    streak: {
      ...defaults.streak,
      ...(obj.streak && typeof obj.streak === 'object' ? obj.streak : {}),
    },
    settings: {
      ...defaults.settings,
      ...(obj.settings && typeof obj.settings === 'object' ? obj.settings : {}),
    },
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return mergeWithDefaults(parsed) ?? createDefaultState();
  } catch {
    return createDefaultState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted private browsing modes
  }
}

export function exportAppStateJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseAppStateJson(raw: string): AppState | null {
  try {
    const parsed = JSON.parse(raw);
    return mergeWithDefaults(parsed);
  } catch {
    return null;
  }
}

function inferGender(es: string): 'm' | 'f' | undefined {
  const lower = es.trim().toLowerCase();
  if (lower.startsWith('el ') || lower.startsWith('un ')) return 'm';
  if (lower.startsWith('la ') || lower.startsWith('una ')) return 'f';
  return undefined;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function toCustomWord(
  raw: { es?: string; en?: string; tr?: string; exampleEs?: string; exampleEn?: string; exampleTr?: string },
  index: number
): Word | null {
  const es = raw.es?.trim();
  const en = raw.en?.trim();
  if (!es || !en) return null;

  const tr = raw.tr?.trim() || en;
  const exampleEs = raw.exampleEs?.trim() || `${es}.`;
  const exampleEn = raw.exampleEn?.trim() || en;
  const exampleTr = raw.exampleTr?.trim() || tr;

  return {
    id: `custom-${slugify(es) || 'word'}-${Date.now()}-${index}`,
    unit: 'custom',
    es,
    en,
    tr,
    pos: inferGender(es) ? 'noun' : 'other',
    gender: inferGender(es),
    exampleEs,
    exampleEn,
    exampleTr,
  };
}

export function importWordsFromText(raw: string): Word[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // Try JSON array first
  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr)) {
        const result: Word[] = [];
        arr.forEach((item, idx) => {
          if (item && typeof item === 'object') {
            const w = toCustomWord(
              {
                es: item.es ?? item.word ?? item.text ?? item.spanish,
                en: item.en ?? item.translation ?? item.english ?? item.meaning,
                tr: item.tr ?? item.turkish,
                exampleEs: item.exampleEs ?? item.example ?? item.sentence,
                exampleEn: item.exampleEn,
                exampleTr: item.exampleTr,
              },
              idx
            );
            if (w) result.push(w);
          }
        });
        return result;
      }
    } catch {
      return [];
    }
  }

  // Fallback: CSV / TSV lines (es,en,tr,exampleEs)
  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const words: Word[] = [];

  lines.forEach((line, idx) => {
    const delimiter = line.includes('\t') ? '\t' : ',';
    const cols = line.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 2) return;

    // Skip header row
    const first = cols[0].toLowerCase();
    if (idx === 0 && (first === 'es' || first === 'spanish' || first === 'word')) return;

    const w = toCustomWord(
      {
        es: cols[0],
        en: cols[1],
        tr: cols[2],
        exampleEs: cols[3],
        exampleEn: cols[4],
        exampleTr: cols[5],
      },
      idx
    );
    if (w) words.push(w);
  });

  return words;
}
