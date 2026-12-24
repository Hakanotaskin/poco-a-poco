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
    <div className="space-y-5">
      <div className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6]">
        Cümledeki boşluğu tamamla
      </div>

      <div className="rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xl font-black leading-relaxed text-[var(--text-primary)]">
            {parts[0]}
            <span className="inline-block min-w-[76px] mx-1 px-3 py-0.5 rounded-xl border-b-4 border-[#1CB0F6] bg-[#1CB0F6]/15 text-[#1CB0F6] text-center">
              {selected ?? '_____'}
            </span>
            {parts[1]}
          </p>
          <AudioButtons text={question.word.exampleEs} size="sm" />
        </div>

        <p className="text-sm font-bold text-[var(--text-secondary)]">
          {question.word.exampleEn}
        </p>
        {state.settings.showTurkishHints && (
          <p className="text-xs font-bold text-[#FFC800]">🇹🇷 {question.word.exampleTr}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {question.options.map((opt) => {
          const isSelected = selected === opt;
          return (
            <button
              key={opt}
              type="button"
              disabled={locked}
              onClick={() => onSelect(opt)}
              className={`min-h-[54px] px-4 py-3 rounded-2xl font-extrabold text-base border-2 border-b-4 transition-all cursor-pointer ${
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
