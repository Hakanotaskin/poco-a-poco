import type { Word, WordProgress } from '../types/vocab';
import { isWeakWord, sortWordsForReview } from './srs';

export type QuestionType =
  | 'fill_blank'
  | 'listen_pick'
  | 'translate'
  | 'match_pairs'
  | 'type_answer'
  | 'speak';

export type PracticeMode = 'mixed' | 'weak' | 'listening' | 'speaking';

interface BaseQuestion {
  id: string;
  word: Word;
}

export interface FillBlankQuestionData extends BaseQuestion {
  type: 'fill_blank';
  promptSentence: string;
  correctAnswer: string;
  options: string[];
}

export interface ListenPickQuestionData extends BaseQuestion {
  type: 'listen_pick';
  audioText: string;
  correctAnswer: string;
  options: string[];
}

export interface TranslateQuestionData extends BaseQuestion {
  type: 'translate';
  direction: 'es-en' | 'en-es';
  prompt: string;
  hintTr?: string;
  correctAnswer: string;
  options: string[];
}

export interface MatchPairsQuestionData extends BaseQuestion {
  type: 'match_pairs';
  pairs: Array<{ id: string; es: string; en: string }>;
}

export interface TypeAnswerQuestionData extends BaseQuestion {
  type: 'type_answer';
  promptEn: string;
  hintTr: string;
  correctAnswer: string;
}

export interface SpeakQuestionData extends BaseQuestion {
  type: 'speak';
  targetText: string;
  translationEn: string;
  translationTr: string;
}

export type PracticeQuestion =
  | FillBlankQuestionData
  | ListenPickQuestionData
  | TranslateQuestionData
  | MatchPairsQuestionData
  | TypeAnswerQuestionData
  | SpeakQuestionData;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pickDistractors(
  target: Word,
  pool: Word[],
  field: 'es' | 'en' | 'blankTarget',
  count = 3
): string[] {
  const targetVal = (field === 'blankTarget' ? target.blankTarget || target.es : target[field]).toLowerCase();
  const samePos = shuffle(pool.filter((w) => w.id !== target.id && w.pos === target.pos));
  const otherPos = shuffle(pool.filter((w) => w.id !== target.id && w.pos !== target.pos));
  const candidates = [...samePos, ...otherPos];

  const picked: string[] = [];
  const seen = new Set<string>([targetVal]);
  for (const w of candidates) {
    const raw = field === 'blankTarget' ? w.blankTarget || w.es : w[field];
    const key = raw.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      picked.push(raw);
      if (picked.length >= count) break;
    }
  }
  return picked;
}

function buildFillBlank(word: Word, pool: Word[], idx: number): FillBlankQuestionData | null {
  const target = word.blankTarget?.trim();
  if (!target) return null;
  const regex = new RegExp(escapeRegExp(target), 'i');
  if (!regex.test(word.exampleEs)) return null;

  const promptSentence = word.exampleEs.replace(regex, '_____');
  const distractors = pickDistractors(word, pool, 'blankTarget', 3);
  if (distractors.length < 1) return null;

  return {
    id: `q-${idx}-${word.id}-fb`,
    type: 'fill_blank',
    word,
    promptSentence,
    correctAnswer: target,
    options: shuffle([target, ...distractors]),
  };
}

function buildListenPick(word: Word, pool: Word[], idx: number): ListenPickQuestionData {
  const distractors = pickDistractors(word, pool, 'en', 3);
  return {
    id: `q-${idx}-${word.id}-lp`,
    type: 'listen_pick',
    word,
    audioText: word.es,
    correctAnswer: word.en,
    options: shuffle([word.en, ...distractors]),
  };
}

function buildTranslate(word: Word, pool: Word[], idx: number): TranslateQuestionData {
  const esToEn = idx % 2 === 0;
  if (esToEn) {
    const distractors = pickDistractors(word, pool, 'en', 3);
    return {
      id: `q-${idx}-${word.id}-tr`,
      type: 'translate',
      word,
      direction: 'es-en',
      prompt: word.es,
      correctAnswer: word.en,
      options: shuffle([word.en, ...distractors]),
    };
  }
  const distractors = pickDistractors(word, pool, 'es', 3);
  return {
    id: `q-${idx}-${word.id}-tr`,
    type: 'translate',
    word,
    direction: 'en-es',
    prompt: word.en,
    hintTr: word.tr,
    correctAnswer: word.es,
    options: shuffle([word.es, ...distractors]),
  };
}

function buildMatchPairs(word: Word, pool: Word[], idx: number): MatchPairsQuestionData | null {
  if (pool.length < 2) return null;
  const others = shuffle(pool.filter((w) => w.id !== word.id)).slice(0, 3);
  const selected = shuffle([word, ...others]);
  return {
    id: `q-${idx}-${word.id}-mp`,
    type: 'match_pairs',
    word,
    pairs: selected.map((w) => ({ id: w.id, es: w.es, en: w.en })),
  };
}

function buildTypeAnswer(word: Word, idx: number): TypeAnswerQuestionData {
  return {
    id: `q-${idx}-${word.id}-ta`,
    type: 'type_answer',
    word,
    promptEn: word.en,
    hintTr: word.tr,
    correctAnswer: word.es,
  };
}

function buildSpeak(word: Word, idx: number): SpeakQuestionData {
  const useSentence = idx % 2 === 1 && word.exampleEs.split(' ').length <= 7;
  return {
    id: `q-${idx}-${word.id}-sp`,
    type: 'speak',
    word,
    targetText: useSentence ? word.exampleEs : word.es,
    translationEn: useSentence ? word.exampleEn : word.en,
    translationTr: useSentence ? word.exampleTr : word.tr,
  };
}

export function generatePracticeSession(opts: {
  words: Word[];
  progressMap: Record<string, WordProgress>;
  count: number;
  mode: PracticeMode;
  micEnabled: boolean;
  today: string;
}): PracticeQuestion[] {
  const { words, progressMap, count, mode, micEnabled, today } = opts;
  if (words.length === 0 || count <= 0) return [];

  let prioritized = sortWordsForReview(words, progressMap, today);
  if (mode === 'weak') {
    const weakOnly = prioritized.filter((w) => isWeakWord(progressMap[w.id]));
    if (weakOnly.length > 0) {
      prioritized = weakOnly;
    }
  }

  const questions: PracticeQuestion[] = [];
  const mixedRotation: QuestionType[] = [
    'fill_blank',
    'listen_pick',
    'translate',
    'match_pairs',
    'type_answer',
    'speak',
  ];

  for (let i = 0; i < count; i++) {
    const word = prioritized[i % prioritized.length];
    let desiredType: QuestionType;

    if (mode === 'listening') {
      desiredType = i % 3 === 2 ? 'fill_blank' : 'listen_pick';
    } else if (mode === 'speaking') {
      desiredType = micEnabled ? 'speak' : 'listen_pick';
    } else {
      desiredType = mixedRotation[i % mixedRotation.length];
    }

    if (desiredType === 'speak' && !micEnabled) {
      desiredType = 'listen_pick';
    }

    let q: PracticeQuestion | null = null;
    if (desiredType === 'fill_blank') {
      q = buildFillBlank(word, words, i) ?? buildTranslate(word, words, i);
    } else if (desiredType === 'listen_pick') {
      q = buildListenPick(word, words, i);
    } else if (desiredType === 'translate') {
      q = buildTranslate(word, words, i);
    } else if (desiredType === 'match_pairs') {
      q = buildMatchPairs(word, words, i) ?? buildTranslate(word, words, i);
    } else if (desiredType === 'type_answer') {
      q = buildTypeAnswer(word, i);
    } else if (desiredType === 'speak') {
      q = buildSpeak(word, i);
    }

    if (q) questions.push(q);
  }

  return questions;
}
