import { Check, Lock } from 'lucide-react';
import { SECTION_1_UNITS } from '../../data/units';
import { CURRICULUM_WORDS } from '../../data/curriculum';
import { useApp } from '../../context/AppContext';
import { getMasteryLevel } from '../../lib/srs';

export function UnitList() {
  const { state, toggleUnit } = useApp();

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-black uppercase tracking-wider text-[var(--text-secondary)]">
          Section 1 · Üniteler (1–10)
        </h2>
        <span className="text-xs font-extrabold text-[#58CC02]">
          {state.enabledUnits.length}/10 aktif
        </span>
      </div>

      {SECTION_1_UNITS.map((u) => {
        const enabled = state.enabledUnits.includes(u.unit);
        const unitWords = CURRICULUM_WORDS.filter((w) => w.unit === u.unit);
        const strongCount = unitWords.filter(
          (w) => getMasteryLevel(state.progress[w.id]) === 'strong'
        ).length;
        const pct = unitWords.length > 0 ? Math.round((strongCount / unitWords.length) * 100) : 0;

        return (
          <button
            key={u.unit}
            type="button"
            onClick={() => toggleUnit(u.unit)}
            className={`w-full rounded-2xl p-3.5 border-2 text-left transition-all cursor-pointer ${
              enabled
                ? 'bg-[var(--bg-card)] border-[#58CC02]/45'
                : 'bg-[var(--bg-card)]/60 border-[var(--border-subtle)] opacity-75'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-2xl leading-none shrink-0">{u.emoji}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-[#1CB0F6]">Unit {u.unit}</span>
                    {u.unit === 8 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FFC800]/20 text-[#FFC800] text-[10px] font-black">
                        Seviyen · 8.5
                      </span>
                    )}
                  </div>
                  <div className="font-black text-sm text-[var(--text-primary)] truncate">
                    {u.title}
                  </div>
                  <div className="text-xs font-bold text-[var(--text-secondary)] truncate">
                    {u.titleTr} · {unitWords.length} kelime
                  </div>
                </div>
              </div>

              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  enabled
                    ? 'bg-[#58CC02] text-[#131F24]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {enabled ? <Check size={18} strokeWidth={3} /> : <Lock size={16} />}
              </div>
            </div>

            {enabled && (
              <div className="mt-2.5 flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#58CC02] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-[11px] font-extrabold text-[var(--text-secondary)]">
                  {strongCount}/{unitWords.length} güçlü
                </span>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
