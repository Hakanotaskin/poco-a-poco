import { describe, it, expect } from 'vitest';
import {
  reviewWord,
  getMasteryLevel,
  isWeakWord,
  sortWordsForReview,
  recordDailyActivity,
} from '../srs';
import type { StreakState, Word, WordProgress } from '../../types/vocab';

const sampleWord = (id: string): Word => ({
  id,
  unit: 1,
  es: id,
  en: id,
  tr: id,
  pos: 'noun',
  exampleEs: id,
  exampleEn: id,
  exampleTr: id,
});

describe('SM-2 SRS engine', () => {
  it('resets repetitions and sets dueDate to today on Again (1) while keeping easeFactor >= 1.3', () => {
    let p = reviewWord(undefined, 'w1', 4, '2026-12-25');
    expect(p.repetitions).toBe(1);
    expect(p.intervalDays).toBe(1);
    expect(p.dueDate).toBe('2026-12-26');

    for (let i = 0; i < 6; i++) {
      p = reviewWord(p, 'w1', 1, '2026-12-25');
    }
    expect(p.repetitions).toBe(0);
    expect(p.intervalDays).toBe(0);
    expect(p.dueDate).toBe('2026-12-25');
    expect(p.easeFactor).toBeGreaterThanOrEqual(1.3);
    expect(p.wrongCount).toBe(6);
  });

  it('progresses intervals 1 -> 6 -> scaled by easeFactor on Good (4)', () => {
    const p1 = reviewWord(undefined, 'w1', 4, '2026-12-25');
    expect(p1.intervalDays).toBe(1);
    expect(p1.dueDate).toBe('2026-12-26');

    const p2 = reviewWord(p1, 'w1', 4, '2026-12-26');
    expect(p2.intervalDays).toBe(6);
    expect(p2.dueDate).toBe('2027-01-01');

    const p3 = reviewWord(p2, 'w1', 4, '2027-01-01');
    expect(p3.intervalDays).toBeGreaterThanOrEqual(14);
    expect(getMasteryLevel(p3)).toBe('strong');
  });

  it('identifies weak words and prioritizes weak/due words before new and future words', () => {
    const weakProg: WordProgress = {
      wordId: 'weak',
      easeFactor: 1.9,
      intervalDays: 0,
      repetitions: 0,
      dueDate: '2026-12-25',
      correctCount: 1,
      wrongCount: 2,
    };
    const dueProg: WordProgress = {
      wordId: 'due',
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 1,
      dueDate: '2026-12-24',
      correctCount: 2,
      wrongCount: 0,
    };
    const futureProg: WordProgress = {
      wordId: 'future',
      easeFactor: 2.6,
      intervalDays: 10,
      repetitions: 3,
      dueDate: '2027-01-05',
      correctCount: 5,
      wrongCount: 0,
    };

    expect(isWeakWord(weakProg)).toBe(true);
    expect(isWeakWord(dueProg)).toBe(false);

    const words = [sampleWord('future'), sampleWord('new'), sampleWord('due'), sampleWord('weak')];
    const sorted = sortWordsForReview(
      words,
      { weak: weakProg, due: dueProg, future: futureProg },
      '2026-12-25'
    );
    expect(sorted.map((w) => w.id)).toEqual(['weak', 'due', 'new', 'future']);
  });

  it('tracks daily streak across consecutive days, same-day reviews, and gaps', () => {
    const initial: StreakState = {
      currentStreak: 0,
      bestStreak: 0,
      lastActiveDate: null,
      todayReviewedCount: 0,
      todayDate: '2026-12-24',
      weekHistory: [],
    };

    const day1 = recordDailyActivity(initial, '2026-12-24');
    expect(day1.currentStreak).toBe(1);
    expect(day1.todayReviewedCount).toBe(1);
    expect(day1.weekHistory).toContain('2026-12-24');

    const day1Again = recordDailyActivity(day1, '2026-12-24');
    expect(day1Again.currentStreak).toBe(1);
    expect(day1Again.todayReviewedCount).toBe(2);

    const day2 = recordDailyActivity(day1Again, '2026-12-25');
    expect(day2.currentStreak).toBe(2);
    expect(day2.bestStreak).toBe(2);
    expect(day2.todayReviewedCount).toBe(1);

    const afterGap = recordDailyActivity(day2, '2026-12-28');
    expect(afterGap.currentStreak).toBe(1);
    expect(afterGap.bestStreak).toBe(2);
  });
});
