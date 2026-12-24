import { useState } from 'react';
import { Flame } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const DAY_LABELS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

function getCurrentWeekDates(): string[] {
  const now = new Date();
  const jsDay = now.getDay();
  const diffToMon = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  });
}

export function TopBar() {
  const { state, highestEnabledUnit, today, todayReviewed } = useApp();
  const [showWeek, setShowWeek] = useState(false);
  const weekDates = getCurrentWeekDates();
  const activeSet = new Set(state.streak.weekHistory);
  const goalPct = Math.min(100, Math.round((todayReviewed / state.settings.dailyGoal) * 100));

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-app)]/90 backdrop-blur-md border-b border-[var(--border-subtle)]/70 pt-safe">
      <div className="max-w-md mx-auto px-4 py-2.5">
        <div className="flex items-center justify-between gap-3">
          {/* Flag + Unit */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
            <span className="text-base leading-none" role="img" aria-label="Spain">
              🇪🇸
            </span>
            <span className="text-[13px] font-bold tracking-tight">
              Unit {highestEnabledUnit}
            </span>
          </div>

          {/* Slim Daily Progress */}
          <div className="flex-1 max-w-[155px] flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#58CC02] transition-all duration-300"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <span className="text-[12px] font-bold text-[var(--text-secondary)] tabular-nums shrink-0">
              {todayReviewed}/{state.settings.dailyGoal}
            </span>
          </div>

          {/* Tappable Streak Badge */}
          <button
            type="button"
            onClick={() => setShowWeek((s) => !s)}
            aria-label="Haftalık seriyi göster"
            title="Haftalık takvimi aç/kapat"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FFC800]/12 border border-[#FFC800]/30 text-[#FFC800] hover:bg-[#FFC800]/20 transition-colors cursor-pointer"
          >
            <Flame size={15} fill="currentColor" />
            <span className="text-[13px] font-bold tabular-nums">
              {state.streak.currentStreak}
            </span>
          </button>
        </div>

        {/* Expandable Weekly Dots */}
        {showWeek && (
          <div className="mt-2.5 pt-2.5 border-t border-[var(--border-subtle)]/60 flex items-center justify-between px-1 animate-pop">
            {weekDates.map((iso, idx) => {
              const done = activeSet.has(iso);
              const isToday = iso === today;
              return (
                <div key={iso} className="flex flex-col items-center gap-1">
                  <span
                    className={`text-[10px] font-semibold ${
                      isToday ? 'text-[#58CC02]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {DAY_LABELS[idx]}
                  </span>
                  <div
                    className={`h-1.5 w-6 rounded-full transition-colors ${
                      done
                        ? 'bg-[#58CC02]'
                        : isToday
                        ? 'bg-[var(--border-subtle)] ring-1 ring-[#58CC02]/60'
                        : 'bg-[var(--bg-elevated)]'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}
