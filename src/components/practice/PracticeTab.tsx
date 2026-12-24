import { useState } from 'react';
import { Headphones, Mic, ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  generatePracticeSession,
  type PracticeMode,
  type PracticeQuestion,
} from '../../lib/questionGenerator';
import { isSpeechRecognitionSupported } from '../../lib/speech';
import { PracticeSession } from './PracticeSession';
import { TactileButton } from '../ui/TactileButton';

interface PracticeTabProps {
  onGoToCards?: () => void;
}

export function PracticeTab({ onGoToCards }: PracticeTabProps) {
  const { state, activeWords, weakWords, dueCount, today } = useApp();
  const [activeSession, setActiveSession] = useState<{
    mode: PracticeMode;
    count: number;
    questions: PracticeQuestion[];
    key: number;
  } | null>(null);

  const micAvailable = state.settings.micEnabled && isSpeechRecognitionSupported();

  const startMode = (mode: PracticeMode, count: number) => {
    const questions = generatePracticeSession({
      words: activeWords,
      progressMap: state.progress,
      count,
      mode,
      micEnabled: micAvailable,
      today,
    });
    if (questions.length === 0) return;
    setActiveSession({ mode, count, questions, key: Date.now() });
  };

  if (activeSession) {
    return (
      <PracticeSession
        key={activeSession.key}
        initialQuestions={activeSession.questions}
        onExit={() => setActiveSession(null)}
        onRestart={() => startMode(activeSession.mode, activeSession.count)}
        onGoToCards={() => {
          setActiveSession(null);
          onGoToCards?.();
        }}
      />
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Main Hero Card */}
      <div className="rounded-2xl bg-[var(--bg-card)] border border-[#58CC02]/35 p-5 space-y-4 shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#58CC02]/15 text-[#58CC02] text-[11px] font-bold tracking-wide">
              Daily Practice
            </span>
            <h1 className="text-xl font-extrabold tracking-tight">
              Mixed Review Session
            </h1>
            <p className="text-[13px] font-medium text-[var(--text-secondary)] leading-relaxed">
              Fill in the blank, listening, matching, typing & speaking · 10 questions
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-[#58CC02]/15 text-[#58CC02] shrink-0">
            <Sparkles size={22} />
          </div>
        </div>

        <div className="flex items-center gap-3 text-[12px] font-semibold text-[var(--text-secondary)]">
          <span>📚 {activeWords.length} active words</span>
          <span>·</span>
          <span>⏰ {dueCount} due for review</span>
        </div>

        <TactileButton
          variant="green"
          size="lg"
          fullWidth
          onClick={() => startMode('mixed', 10)}
        >
          Start Practice (10 Questions)
        </TactileButton>
      </div>

      {/* Rescue weak words */}
      {weakWords.length > 0 && (
        <div className="rounded-2xl bg-[#FF4B4B]/10 border border-[#FF4B4B]/35 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-[#FF4B4B]/15 text-[#FF4B4B] shrink-0">
              <ShieldAlert size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[14px] text-[#FF4B4B]">
                Rescue Weak Words ({weakWords.length})
              </h3>
              <p className="text-[12px] font-medium text-[var(--text-secondary)] truncate">
                Quick drill on words you missed
              </p>
            </div>
          </div>
          <TactileButton
            variant="red"
            size="sm"
            onClick={() => startMode('weak', Math.min(5, Math.max(3, weakWords.length)))}
          >
            Start
          </TactileButton>
        </div>
      )}

      {/* Focus Modes */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => startMode('listening', 8)}
          className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#1CB0F6]/50 p-4 text-left space-y-2 transition-all active:scale-[0.98] cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#1CB0F6]/15 text-[#1CB0F6] flex items-center justify-center">
            <Headphones size={20} />
          </div>
          <div className="font-bold text-[14px]">Listening Focus</div>
          <p className="text-[12px] font-medium text-[var(--text-secondary)] leading-snug">
            Ear training & comprehension (8 questions)
          </p>
        </button>

        <button
          type="button"
          onClick={() => startMode('speaking', 6)}
          className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#CE82FF]/50 p-4 text-left space-y-2 transition-all active:scale-[0.98] cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#CE82FF]/15 text-[#CE82FF] flex items-center justify-center">
            <Mic size={20} />
          </div>
          <div className="font-bold text-[14px]">Speaking Focus</div>
          <p className="text-[12px] font-medium text-[var(--text-secondary)] leading-snug">
            {micAvailable
              ? 'Speak Spanish aloud with mic (6 questions)'
              : 'Audio listening & recognition (6 questions)'}
          </p>
        </button>
      </div>
    </div>
  );
}
