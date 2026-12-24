import { useRef } from 'react';
import type { TypeAnswerQuestionData } from '../../lib/questionGenerator';
import { AccentBar } from '../ui/AccentBar';
import { useApp } from '../../context/AppContext';

interface Props {
  question: TypeAnswerQuestionData;
  value: string;
  locked: boolean;
  onChange: (val: string) => void;
  onSubmit: () => void;
}

export function TypeAnswerQuestion({
  question,
  value,
  locked,
  onChange,
  onSubmit,
}: Props) {
  const { state } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  const insertChar = (ch: string) => {
    const el = inputRef.current;
    if (!el) {
      onChange(value + ch);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + ch + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };

  return (
    <div className="space-y-5">
      <div className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6]">
        İspanyolcasını yaz
      </div>

      <div className="rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] p-6 text-center space-y-2">
        <h2 className="text-2xl font-black text-[var(--text-primary)]">{question.promptEn}</h2>
        {state.settings.showTurkishHints && (
          <p className="text-sm font-bold text-[#FFC800]">🇹🇷 {question.hintTr}</p>
        )}
      </div>

      <div className="space-y-3">
        <input
          ref={inputRef}
          type="text"
          value={value}
          disabled={locked}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && value.trim() && !locked) {
              onSubmit();
            }
          }}
          placeholder="İspanyolca yaz..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          className="w-full min-h-[54px] px-4 py-3 rounded-2xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] focus:border-[#1CB0F6] outline-none text-lg font-extrabold text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60"
        />
        <AccentBar onInsert={insertChar} disabled={locked} />
      </div>
    </div>
  );
}
