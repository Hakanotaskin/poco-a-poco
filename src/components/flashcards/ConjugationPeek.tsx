import { useState } from 'react';
import { ChevronDown, ChevronUp, Volume2 } from 'lucide-react';
import type { VerbConjugation } from '../../types/vocab';
import { speakSpanish } from '../../lib/speech';
import { useApp } from '../../context/AppContext';

interface ConjugationPeekProps {
  conjugation: VerbConjugation;
}

export function ConjugationPeek({ conjugation }: ConjugationPeekProps) {
  const [open, setOpen] = useState(false);
  const { state } = useApp();

  const rows = [
    { pronoun: 'yo', form: conjugation.yo },
    { pronoun: 'tú', form: conjugation.tu },
    { pronoun: 'él / ella', form: conjugation.el },
  ].filter((r) => !r.form.startsWith('—'));

  return (
    <div
      className="w-full mt-2 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-extrabold text-[#CE82FF] cursor-pointer"
      >
        <span>Fiil Çekimleri (Şimdiki Zaman)</span>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {open && (
        <div className="px-3 pb-2.5 grid grid-cols-3 gap-1.5">
          {rows.map((r) => (
            <button
              key={r.pronoun}
              type="button"
              onClick={() =>
                speakSpanish(`${r.pronoun.split(' ')[0]} ${r.form}`, {
                  accent: state.settings.accent,
                })
              }
              className="flex flex-col items-center p-2 rounded-xl bg-[var(--bg-card)] hover:bg-[#CE82FF]/15 border border-[var(--border-subtle)] transition-colors cursor-pointer"
            >
              <span className="text-[10px] font-bold text-[var(--text-secondary)]">
                {r.pronoun}
              </span>
              <span className="text-sm font-black text-[var(--text-primary)] mt-0.5 inline-flex items-center gap-1">
                {r.form}
                <Volume2 size={11} className="text-[#1CB0F6]" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
