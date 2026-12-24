import type { TranslateQuestionData } from '../../lib/questionGenerator';
import { AudioButtons } from '../ui/AudioButtons';
import { GenderBadge } from '../ui/GenderBadge';
import { useApp } from '../../context/AppContext';

interface Props {
  question: TranslateQuestionData;
  selected: string | null;
  locked: boolean;
  onSelect: (choice: string) => void;
}

export function TranslateQuestion({ question, selected, locked, onSelect }: Props) {
  const { state } = useApp();
  const isEsToEn = question.direction === 'es-en';

  return (
    <div className="space-y-5">
      <div className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6]">
        {isEsToEn ? 'Doğru İngilizce karşılığı seç' : 'Doğru İspanyolca karşılığı seç'}
      </div>

      <div className="rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] p-6 flex flex-col items-center text-center gap-3">
        {isEsToEn && <GenderBadge gender={question.word.gender} pos={question.word.pos} />}
        <h2 className="text-3xl font-black text-[var(--text-primary)]">{question.prompt}</h2>
        {!isEsToEn && state.settings.showTurkishHints && question.hintTr && (
          <p className="text-sm font-bold text-[#FFC800]">🇹🇷 {question.hintTr}</p>
        )}
        {isEsToEn && <AudioButtons text={question.prompt} size="sm" />}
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
