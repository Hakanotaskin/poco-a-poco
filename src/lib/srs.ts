import type { StreakState, Word, WordProgress } from '../types/vocab';

export type ReviewQuality = 1 | 3 | 4 | 5;
export type MasteryLevel = 'new' | 'learning' | 'strong';

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function diffDays(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86_400_000);
}

export function createInitialProgress(wordId: string, today: string): WordProgress {
  return {
    wordId,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    dueDate: today,
    correctCount: 0,
    wrongCount: 0,
  };
}

export function reviewWord(
  progress: WordProgress | undefined,
  wordId: string,
  quality: ReviewQuality,
  today: string
): WordProgress {
  const base = progress ?? createInitialProgress(wordId, today);
  let { easeFactor, intervalDays, repetitions, correctCount, wrongCount } = base;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 0;
    wrongCount += 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else {
    correctCount += 1;
    if (repetitions === 0) {
      intervalDays = quality === 5 ? 3 : 1;
    } else if (repetitions === 1) {
      intervalDays = quality === 3 ? 3 : 6;
    } else {
      const multiplier = quality === 3 ? 1.2 : quality === 5 ? easeFactor * 1.2 : easeFactor;
      intervalDays = Math.max(1, Math.round(intervalDays * multiplier));
    }
    repetitions += 1;
    const efDelta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
    easeFactor = Math.max(1.3, Number((easeFactor + efDelta).toFixed(2)));
  }

  return {
    wordId,
    easeFactor,
    intervalDays,
    repetitions,
    dueDate: addDays(today, intervalDays),
    correctCount,
    wrongCount,
    lastReviewedAt: new Date().toISOString(),
  };
}

export function getMasteryLevel(progress: WordProgress | undefined): MasteryLevel {
  if (!progress || (progress.correctCount === 0 && progress.wrongCount === 0)) {
    return 'new';
  }
  if (progress.repetitions >= 3 && progress.intervalDays >= 6 && !isWeakWord(progress)) {
    return 'strong';
  }
  return 'learning';
}

export function isWeakWord(progress: WordProgress | undefined): boolean {
  if (!progress || progress.wrongCount === 0) return false;
  return progress.wrongCount >= progress.correctCount || progress.easeFactor < 2.1;
}

export function isDueWord(progress: WordProgress | undefined, today: string): boolean {
  if (!progress) return true;
  return progress.dueDate <= today;
}

export function sortWordsForReview(
  words: Word[],
  progressMap: Record<string, WordProgress>,
  today: string
): Word[] {
  const rank = (word: Word): number => {
    const p = progressMap[word.id];
    if (!p) return 2; // new
    if (isWeakWord(p)) return 0; // weak first
    if (p.dueDate <= today) return 1; // due
    return 3; // future
  };

  return [...words].sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    const pa = progressMap[a.id];
    const pb = progressMap[b.id];
    if (pa && pb) {
      if (pa.dueDate !== pb.dueDate) return pa.dueDate.localeCompare(pb.dueDate);
      return pa.easeFactor - pb.easeFactor;
    }
    return 0;
  });
}

export function recordDailyActivity(streak: StreakState, today: string): StreakState {
  const sameDay = streak.lastActiveDate === today;
  const todayCount = streak.todayDate === today ? streak.todayReviewedCount + 1 : 1;

  let currentStreak = streak.currentStreak;
  if (!sameDay) {
    if (streak.lastActiveDate && diffDays(streak.lastActiveDate, today) === 1) {
      currentStreak = streak.currentStreak + 1;
    } else {
      currentStreak = 1;
    }
  }

  const bestStreak = Math.max(streak.bestStreak, currentStreak);
  const weekSet = new Set(streak.weekHistory);
  weekSet.add(today);
  const weekHistory = Array.from(weekSet)
    .filter((d) => diffDays(d, today) <= 14)
    .sort();

  return {
    currentStreak,
    bestStreak,
    lastActiveDate: today,
    todayReviewedCount: todayCount,
    todayDate: today,
    weekHistory,
  };
}
