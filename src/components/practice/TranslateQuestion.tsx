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
    <div className="space-y-4">
      <div className="text-[12px] font-bold tracking-wide text-[#1CB0F6]">
        {isEsToEn ? 'Doğru İngilizce karşılığı seç' : 'Doğru İspanyolca karşılığı seç'}
      </div>

      <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 flex flex-col items-center text-center gap-2.5">
        {isEsToEn && (
          <GenderBadge gender={question.word.gender} pos={question.word.pos} wordEs={question.word.es} />
        )}
        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">{question.prompt}</h2>
        {!isEsToEn && state.settings.showTurkishHints && question.hintTr && (
          <p className="text-[13px] font-semibold text-[#FFC800]">🇹🇷 {question.hintTr}</p>
        )}
        {isEsToEn && <AudioButtons text={question.prompt} size="sm" />}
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
