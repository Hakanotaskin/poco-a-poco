import { describe, it, expect, beforeEach } from 'vitest';
import { SECTION_1_UNITS } from '../../data/units';
import { CURRICULUM_WORDS } from '../../data/curriculum';
import {
  STORAGE_KEY,
  loadAppState,
  saveAppState,
  exportAppStateJson,
  parseAppStateJson,
  importWordsFromText,
} from '../storage';

describe('Section 1 curriculum integrity', () => {
  it('contains all 10 Duolingo Section 1 units with Unit 8 as Discuss languages', () => {
    expect(SECTION_1_UNITS).toHaveLength(10);
    const unit8 = SECTION_1_UNITS.find((u) => u.unit === 8);
    expect(unit8?.title).toBe('Discuss languages');
  });

  it('has at least 15 unique words per unit across Units 1–10', () => {
    const ids = new Set<string>();
    for (const word of CURRICULUM_WORDS) {
      expect(ids.has(word.id)).toBe(false);
      ids.add(word.id);
    }

    for (let u = 1; u <= 10; u++) {
      const unitWords = CURRICULUM_WORDS.filter((w) => w.unit === u);
      expect(unitWords.length).toBeGreaterThanOrEqual(15);
    }
  });

  it('ensures every blankTarget exists inside exampleEs case-insensitively', () => {
    for (const word of CURRICULUM_WORDS) {
      if (word.blankTarget) {
        expect(word.exampleEs.toLowerCase()).toContain(word.blankTarget.toLowerCase());
      }
    }
  });

  it('ensures every verb includes yo/tu/el conjugations', () => {
    const verbs = CURRICULUM_WORDS.filter((w) => w.pos === 'verb');
    expect(verbs.length).toBeGreaterThan(10);
    for (const verb of verbs) {
      expect(verb.conjugation).toBeDefined();
      expect(verb.conjugation?.yo.length).toBeGreaterThan(0);
      expect(verb.conjugation?.tu.length).toBeGreaterThan(0);
      expect(verb.conjugation?.el.length).toBeGreaterThan(0);
    }
  });
});

describe('Storage layer & Duolingo word importer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns clean defaults when localStorage is empty or corrupt JSON', () => {
    const emptyState = loadAppState();
    expect(emptyState.enabledUnits).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(emptyState.settings.theme).toBe('dark');
    expect(emptyState.settings.accent).toBe('es-ES');
    expect(emptyState.settings.showTurkishHints).toBe(false);

    localStorage.setItem(STORAGE_KEY, '{corrupt json!!!');
    const recovered = loadAppState();
    expect(recovered.enabledUnits).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(recovered.settings.theme).toBe('dark');
  });

  it('persists and round-trips state via localStorage and JSON export/import', () => {
    const state = loadAppState();
    state.enabledUnits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    state.settings.accent = 'es-MX';
    saveAppState(state);

    const reloaded = loadAppState();
    expect(reloaded.enabledUnits).toContain(9);
    expect(reloaded.settings.accent).toBe('es-MX');

    const json = exportAppStateJson(reloaded);
    const parsed = parseAppStateJson(json);
    expect(parsed?.enabledUnits).toContain(9);
    expect(parseAppStateJson('invalid')).toBeNull();
  });

  it('imports custom words from CSV and JSON formats while skipping invalid rows', () => {
    const csv = [
      'es,en,tr,exampleEs',
      'la biblioteca,the library,kütüphane,Estudio en la biblioteca.',
      'el libro,the book,kitap',
      '   ',
    ].join('\n');

    const csvWords = importWordsFromText(csv);
    expect(csvWords).toHaveLength(2);
    expect(csvWords[0].unit).toBe('custom');
    expect(csvWords[0].gender).toBe('f');
    expect(csvWords[1].gender).toBe('m');

    const jsonText = JSON.stringify([
      { es: 'aprender', en: 'to learn', tr: 'öğrenmek', exampleEs: 'Quiero aprender español.' },
      { es: '' },
    ]);
    const jsonWords = importWordsFromText(jsonText);
    expect(jsonWords).toHaveLength(1);
    expect(jsonWords[0].es).toBe('aprender');
  });

  it('rejects non-backup JSON shapes and sanitizes corrupt nested fields safely', () => {
    // Uploading a JSON array or empty object as a backup must return null (not wipe data)
    expect(parseAppStateJson('[]')).toBeNull();
    expect(parseAppStateJson('{}')).toBeNull();
    expect(parseAppStateJson('[{"es":"hola","en":"hello"}]')).toBeNull();

    // Corrupt nested fields in localStorage must not crash or leave invalid types
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        enabledUnits: [1, 2],
        customWords: [{ id: 'bad', es: 'hola' }], // missing en
        progress: { w1: { wordId: 'w1', dueDate: 12345 }, badArr: null },
        streak: { weekHistory: 'not-an-array', currentStreak: 'bad' },
        settings: { dailyGoal: 0, theme: 'dark' },
      })
    );
    const recovered = loadAppState();
    expect(recovered.customWords).toEqual([]);
    expect(recovered.progress).toEqual({});
    expect(Array.isArray(recovered.streak.weekHistory)).toBe(true);
    expect(recovered.settings.dailyGoal).toBe(15);
  });
});
