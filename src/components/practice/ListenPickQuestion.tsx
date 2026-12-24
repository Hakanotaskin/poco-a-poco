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
    <div className="space-y-4">
      <div className="text-[12px] font-bold tracking-wide text-[#1CB0F6]">
        Dinle ve doğru anlamı seç
      </div>

      <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 flex flex-col items-center gap-2.5">
        <AudioButtons text={question.audioText} size="lg" />
        <p className="text-[12px] font-medium text-[var(--text-secondary)]">
          Tekrar dinlemek için dokun (normal veya yavaş)
        </p>
      </div>

      <div className="space-y-2">
        {question.options.map((opt) => {
          const isSelected = selected === opt;
          return (
            <button
              key={opt}
              type="button"
              disabled={locked}
              onClick={() => onSelect(opt)}
              className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl text-left font-bold text-[15px] border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#1CB0F6]/18 border-[#1CB0F6] text-[#1CB0F6]'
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
