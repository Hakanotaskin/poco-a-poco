import { describe, it, expect } from 'vitest';
import { evaluateTypedAnswer, evaluateSpokenAnswer, normalizeSpanish } from '../evaluator';
import { generatePracticeSession } from '../questionGenerator';
import { CURRICULUM_WORDS } from '../../data/curriculum';

describe('Spanish answer & speech evaluator', () => {
  it('normalizes Spanish accents, case, and inverted punctuation', () => {
    expect(normalizeSpanish('¿Cómo estás?')).toBe('como estas');
    expect(normalizeSpanish('¡Español!')).toBe('espanol');
  });

  it('distinguishes exact typed match from accent-warning match and wrong answers', () => {
    expect(evaluateTypedAnswer('español', 'español')).toEqual({
      correct: true,
      accentWarning: false,
    });
    expect(evaluateTypedAnswer('espanol', 'español')).toEqual({
      correct: true,
      accentWarning: true,
    });
    expect(evaluateTypedAnswer('el cafe', 'el café')).toEqual({
      correct: true,
      accentWarning: true,
    });
    expect(evaluateTypedAnswer('agua', 'café')).toEqual({
      correct: false,
      accentWarning: false,
    });
  });

  it('evaluates spoken transcripts with >= 0.8 similarity threshold', () => {
    const exact = evaluateSpokenAnswer('yo hablo espanol', 'Yo hablo español.');
    expect(exact.correct).toBe(true);
    expect(exact.similarity).toBe(1);

    const close = evaluateSpokenAnswer('yo hablo espano', 'Yo hablo español.');
    expect(close.correct).toBe(true);
    expect(close.similarity).toBeGreaterThanOrEqual(0.8);

    const wrong = evaluateSpokenAnswer('buenos dias', 'Yo hablo español.');
    expect(wrong.correct).toBe(false);

    // Article-stripped spoken answers should be accepted (e.g. saying "café" for "el café")
    const noArticle = evaluateSpokenAnswer('café', 'el café');
    expect(noArticle.correct).toBe(true);
    expect(noArticle.similarity).toBeGreaterThanOrEqual(0.8);
  });
});

describe('Practice question generator', () => {
  it('generates requested count, masks blankTarget in fill_blank, and omits speak when mic disabled', () => {
    const words = CURRICULUM_WORDS.filter((w) => w.unit === 8);
    const session = generatePracticeSession({
      words,
      progressMap: {},
      count: 10,
      mode: 'mixed',
      micEnabled: false,
      today: '2026-12-25',
    });

    expect(session).toHaveLength(10);
    expect(session.some((q) => q.type === 'speak')).toBe(false);

    const fillBlanks = session.filter((q) => q.type === 'fill_blank');
    expect(fillBlanks.length).toBeGreaterThan(0);
    for (const q of fillBlanks) {
      expect(q.promptSentence).toContain('_____');
      expect(q.options).toContain(q.correctAnswer);
    }
  });

  it('handles tiny word pools (<4 words) without hanging or crashing', () => {
    const tinyPool = CURRICULUM_WORDS.slice(0, 2);
    const session = generatePracticeSession({
      words: tinyPool,
      progressMap: {},
      count: 5,
      mode: 'mixed',
      micEnabled: true,
      today: '2026-12-25',
    });

    expect(session.length).toBeGreaterThan(0);
    expect(session.length).toBeLessThanOrEqual(5);
    for (const q of session) {
      if (q.type === 'match_pairs') {
        expect(q.pairs.length).toBeLessThanOrEqual(2);
      }
    }
  });
});
