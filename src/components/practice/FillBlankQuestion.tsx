import type { FillBlankQuestionData } from '../../lib/questionGenerator';
import { AudioButtons } from '../ui/AudioButtons';
import { useApp } from '../../context/AppContext';

interface Props {
  question: FillBlankQuestionData;
  selected: string | null;
  locked: boolean;
  onSelect: (choice: string) => void;
}

export function FillBlankQuestion({ question, selected, locked, onSelect }: Props) {
  const { state } = useApp();
  const parts = question.promptSentence.split('_____');

  return (
    <div className="space-y-4">
      <div className="text-[12px] font-bold tracking-wide text-[#1CB0F6]">
        Cümledeki boşluğu tamamla
      </div>

      <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[18px] font-bold leading-relaxed text-[var(--text-primary)]">
            {parts[0]}
            <span className="inline-block min-w-[70px] mx-1 px-2.5 py-0.5 rounded-lg border-b-2 border-[#1CB0F6] bg-[#1CB0F6]/15 text-[#1CB0F6] text-center">
              {selected ?? '_____'}
            </span>
            {parts[1]}
          </p>
          <AudioButtons text={question.word.exampleEs} size="sm" />
        </div>

        <p className="text-[13px] font-medium text-[var(--text-secondary)]">
          {question.word.exampleEn}
        </p>
        {state.settings.showTurkishHints && (
          <p className="text-[12px] font-medium text-[#FFC800]">🇹🇷 {question.word.exampleTr}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {question.options.map((opt) => {
          const isSelected = selected === opt;
          return (
            <button
              key={opt}
              type="button"
              disabled={locked}
              onClick={() => onSelect(opt)}
              className={`min-h-[48px] px-3.5 py-2.5 rounded-xl font-bold text-[15px] border transition-all cursor-pointer ${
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
