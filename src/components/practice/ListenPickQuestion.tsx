import { useEffect } from 'react';
import type { ListenPickQuestionData } from '../../lib/questionGenerator';
import { AudioButtons } from '../ui/AudioButtons';
import { speakSpanish } from '../../lib/speech';
import { useApp } from '../../context/AppContext';

interface Props {
  question: ListenPickQuestionData;
  selected: string | null;
  locked: boolean;
  onSelect: (choice: string) => void;
}

export function ListenPickQuestion({ question, selected, locked, onSelect }: Props) {
  const { state } = useApp();

  useEffect(() => {
    speakSpanish(question.audioText, { accent: state.settings.accent });
  }, [question.id, question.audioText, state.settings.accent]);

  return (
    <div className="space-y-5">
      <div className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6]">
        Dinle ve doğru anlamı seç
      </div>

      <div className="rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] p-6 flex flex-col items-center gap-3">
        <AudioButtons text={question.audioText} size="lg" />
        <p className="text-xs font-bold text-[var(--text-secondary)]">
          Tekrar dinlemek için hoparlöre veya kaplumbağaya dokun
        </p>
      </div>

      <div className="space-y-2.5">
        {question.options.map((opt) => {
          const isSelected = selected === opt;
          return (
            <button
              key={opt}
              type="button"
              disabled={locked}
              onClick={() => onSelect(opt)}
              className={`w-full min-h-[52px] px-4 py-3 rounded-2xl text-left font-extrabold text-base border-2 border-b-4 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#1CB0F6]/20 border-[#1CB0F6] text-[#1CB0F6]'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              } disabled:cursor-default`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
