import { useState } from 'react';
import { CheckCircle2, Trophy, X, XCircle } from 'lucide-react';
import type { PracticeQuestion } from '../../lib/questionGenerator';
import { evaluateSpokenAnswer, evaluateTypedAnswer } from '../../lib/evaluator';
import { playChime } from '../../lib/soundEffects';
import { speakSpanish } from '../../lib/speech';
import { useApp } from '../../context/AppContext';
import { TactileButton } from '../ui/TactileButton';
import { AudioButtons } from '../ui/AudioButtons';
import { FillBlankQuestion } from './FillBlankQuestion';
import { ListenPickQuestion } from './ListenPickQuestion';
import { TranslateQuestion } from './TranslateQuestion';
import { MatchPairsQuestion } from './MatchPairsQuestion';
import { TypeAnswerQuestion } from './TypeAnswerQuestion';
import { SpeakQuestion } from './SpeakQuestion';

interface PracticeSessionProps {
  initialQuestions: PracticeQuestion[];
  onExit: () => void;
  onRestart: () => void;
  onGoToCards?: () => void;
}

interface FeedbackState {
  status: 'correct' | 'wrong' | 'skipped';
  message: string;
  subMessage?: string;
}

export function PracticeSession({
  initialQuestions,
  onExit,
  onRestart,
  onGoToCards,
}: PracticeSessionProps) {
  const { state, recordReview } = useApp();
  const [queue, setQueue] = useState<PracticeQuestion[]>(initialQuestions);
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [typedValue, setTypedValue] = useState('');
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [retriedIds, setRetriedIds] = useState<Set<string>>(new Set());

  const current = queue[index];
  const finished = index >= queue.length;
  const progressPct = queue.length > 0 ? Math.round((index / queue.length) * 100) : 100;

  const finalizeAnswer = (
    correct: boolean,
    message: string,
    subMessage?: string,
    skipSrs = false
  ) => {
    if (!current) return;
    setFeedback({ status: correct ? 'correct' : 'wrong', message, subMessage });
    setTotalAnswered((n) => n + 1);

    if (correct) {
      setCorrectCount((n) => n + 1);
      playChime('correct', state.settings.soundEffects);
      if (!skipSrs) recordReview(current.word.id, 4);
    } else {
      playChime('wrong', state.settings.soundEffects);
      if (!skipSrs) recordReview(current.word.id, 1);
      // Re-queue wrong question AT MOST ONCE at the end (Duolingo pattern)
      const baseId = current.id.replace(/-retry$/, '');
      if (!retriedIds.has(baseId)) {
        setRetriedIds((prev) => new Set(prev).add(baseId));
        setQueue((prev) => [...prev, { ...current, id: `${baseId}-retry` }]);
      }
    }
    speakSpanish(current.word.exampleEs, { accent: state.settings.accent });
  };

  const handleSkipSpeak = () => {
    if (!current || current.type !== 'speak' || feedback) return;
    setFeedback({
      status: 'skipped',
      message: 'Speaking exercise skipped',
      subMessage: current.targetText,
    });
  };

  const handleCheck = () => {
    if (!current || feedback) return;

    if (
      current.type === 'fill_blank' ||
      current.type === 'listen_pick' ||
      current.type === 'translate'
    ) {
      if (!selectedChoice) return;
      const isRight = selectedChoice === current.correctAnswer;
      finalizeAnswer(
        isRight,
        isRight ? '¡Correcto! Nice job!' : `Correct answer: ${current.correctAnswer}`,
        `${current.word.exampleEs} — ${current.word.exampleEn}`
      );
    } else if (current.type === 'type_answer') {
      if (!typedValue.trim()) return;
      const res = evaluateTypedAnswer(typedValue, current.correctAnswer);
      if (res.correct) {
        finalizeAnswer(
          true,
          res.accentWarning
            ? `Correct! Watch the accent: ${current.correctAnswer}`
            : '¡Perfecto! Spot on!',
          `${current.word.exampleEs}`
        );
      } else {
        finalizeAnswer(
          false,
          `Correct answer: ${current.correctAnswer}`,
          `${current.word.exampleEs} — ${current.word.exampleEn}`
        );
      }
    }
  };

  const handleSpeakTranscript = (transcript: string) => {
    if (!current || current.type !== 'speak' || feedback) return;
    setSpokenTranscript(transcript);
    const res = evaluateSpokenAnswer(transcript, current.targetText);
    finalizeAnswer(
      res.correct,
      res.correct
        ? `Great pronunciation! (${Math.round(res.similarity * 100)}%)`
        : `Try again: ${current.targetText}`,
      `Heard: “${transcript}”`
    );
  };

  const handleNext = () => {
    const nextIdx = index + 1;
    setIndex(nextIdx);
    setSelectedChoice(null);
    setTypedValue('');
    setSpokenTranscript('');
    setFeedback(null);
    if (nextIdx >= queue.length) {
      playChime('complete', state.settings.soundEffects);
    }
  };

  if (finished) {
    const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 100;
    return (
      <div className="rounded-3xl bg-[var(--bg-card)] border-2 border-[#58CC02]/50 p-6 text-center space-y-5 animate-pop">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FFC800]/20 text-[#FFC800] flex items-center justify-center">
          <Trophy size={36} />
        </div>
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold text-[#58CC02]">¡Muy bien! Session Complete</h2>
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            Great work on today’s vocabulary and pronunciation review.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[var(--bg-elevated)] p-3.5">
            <div className="text-xs font-bold text-[var(--text-secondary)]">Accuracy</div>
            <div className="text-2xl font-extrabold text-[#58CC02]">{accuracy}%</div>
          </div>
          <div className="rounded-2xl bg-[var(--bg-elevated)] p-3.5">
            <div className="text-xs font-bold text-[var(--text-secondary)]">Score</div>
            <div className="text-2xl font-extrabold text-[#1CB0F6]">
              {correctCount}/{totalAnswered}
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <TactileButton variant="green" size="lg" fullWidth onClick={onRestart}>
            Start New Session
          </TactileButton>
          {onGoToCards && (
            <TactileButton variant="blue" fullWidth onClick={onGoToCards}>
              Go to Flashcards
            </TactileButton>
          )}
          <TactileButton variant="surface" fullWidth onClick={onExit}>
            Back to Practice Menu
          </TactileButton>
        </div>
      </div>
    );
  }

  const canCheck =
    (current.type === 'fill_blank' ||
      current.type === 'listen_pick' ||
      current.type === 'translate')
      ? Boolean(selectedChoice)
      : current.type === 'type_answer'
      ? Boolean(typedValue.trim())
      : false;

  const showManualCheckButton =
    !feedback && current.type !== 'match_pairs' && current.type !== 'speak';

  return (
    <div className="space-y-5">
      {/* Top progress bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          aria-label="Close session"
          className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-pointer"
        >
          <X size={22} />
        </button>
        <div className="flex-1 h-3.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#58CC02] transition-all duration-300"
            style={{ width: `${Math.max(6, progressPct)}%` }}
          />
        </div>
        <span className="text-xs font-black text-[var(--text-secondary)]">
          {index + 1}/{queue.length}
        </span>
      </div>

      {/* Question Body */}
      <div key={current.id} className="animate-pop">
        {current.type === 'fill_blank' && (
          <FillBlankQuestion
            question={current}
            selected={selectedChoice}
            locked={Boolean(feedback)}
            onSelect={setSelectedChoice}
          />
        )}
        {current.type === 'listen_pick' && (
          <ListenPickQuestion
            question={current}
            selected={selectedChoice}
            locked={Boolean(feedback)}
            onSelect={setSelectedChoice}
          />
        )}
        {current.type === 'translate' && (
          <TranslateQuestion
            question={current}
            selected={selectedChoice}
            locked={Boolean(feedback)}
            onSelect={setSelectedChoice}
          />
        )}
        {current.type === 'match_pairs' && (
          <MatchPairsQuestion
            question={current}
            locked={Boolean(feedback)}
            onComplete={(hadMistake) =>
              finalizeAnswer(
                !hadMistake,
                hadMistake ? 'Completed! A little more practice will lock it in.' : '¡Excelente! All matched!',
                `${current.word.exampleEs}`
              )
            }
          />
        )}
        {current.type === 'type_answer' && (
          <TypeAnswerQuestion
            question={current}
            value={typedValue}
            locked={Boolean(feedback)}
            onChange={setTypedValue}
            onSubmit={handleCheck}
          />
        )}
        {current.type === 'speak' && (
          <SpeakQuestion
            question={current}
            locked={Boolean(feedback)}
            transcript={spokenTranscript}
            onTranscript={handleSpeakTranscript}
            onSkip={handleSkipSpeak}
          />
        )}
      </div>

      {/* Action / Feedback area */}
      {showManualCheckButton && (
        <div className="pt-2">
          <TactileButton
            variant="green"
            size="lg"
            fullWidth
            disabled={!canCheck}
            onClick={handleCheck}
          >
            Check Answer
          </TactileButton>
        </div>
      )}

      {/* Spacer when fixed feedback sheet is visible */}
      {feedback && <div className="h-36" />}

      {feedback && (
        <div className="fixed bottom-[68px] inset-x-0 z-40 px-4">
          <div
            className={`max-w-md mx-auto rounded-2xl p-4 border space-y-3 shadow-2xl backdrop-blur-md animate-slide-up ${
              feedback.status === 'correct'
                ? 'bg-[var(--bg-card)]/95 border-[#58CC02]'
                : feedback.status === 'skipped'
                ? 'bg-[var(--bg-card)]/95 border-[#1CB0F6]'
                : 'bg-[var(--bg-card)]/95 border-[#FF4B4B]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                {feedback.status === 'correct' ? (
                  <CheckCircle2 size={22} className="text-[#58CC02] shrink-0 mt-0.5" />
                ) : feedback.status === 'wrong' ? (
                  <XCircle size={22} className="text-[#FF4B4B] shrink-0 mt-0.5" />
                ) : null}
                <div>
                  <div
                    className={`font-black text-base ${
                      feedback.status === 'correct'
                        ? 'text-[#58CC02]'
                        : feedback.status === 'skipped'
                        ? 'text-[#1CB0F6]'
                        : 'text-[#FF4B4B]'
                    }`}
                  >
                    {feedback.message}
                  </div>
                  {feedback.subMessage && (
                    <p className="text-xs font-bold text-[var(--text-secondary)] mt-0.5">
                      {feedback.subMessage}
                    </p>
                  )}
                </div>
              </div>
              {feedback.status !== 'skipped' && (
                <AudioButtons text={current.word.exampleEs} size="sm" />
              )}
            </div>

            <TactileButton
              variant={
                feedback.status === 'correct'
                  ? 'green'
                  : feedback.status === 'skipped'
                  ? 'blue'
                  : 'red'
              }
              size="md"
              fullWidth
              onClick={handleNext}
            >
              Continue
            </TactileButton>
          </div>
        </div>
      )}
    </div>
  );
}
