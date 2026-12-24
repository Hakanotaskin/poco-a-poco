import { Flame, Target } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const DAY_LABELS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

function getCurrentWeekDates(): string[] {
  const now = new Date();
  const jsDay = now.getDay(); // 0=Sun..6=Sat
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
  const weekDates = getCurrentWeekDates();
  const activeSet = new Set(state.streak.weekHistory);
  const goalPct = Math.min(100, Math.round((todayReviewed / state.settings.dailyGoal) * 100));

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-app)]/95 backdrop-blur-md border-b border-[var(--border-subtle)] pt-safe">
      <div className="max-w-lg mx-auto px-4 py-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          {/* Flag + Unit badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
            <span className="text-lg leading-none" role="img" aria-label="Spain">
              🇪🇸
            </span>
            <span className="text-sm font-black tracking-tight">
              Unit {highestEnabledUnit}
            </span>
          </div>

          {/* Daily Goal Pill */}
          <div className="flex-1 max-w-[160px]">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-[var(--text-secondary)] mb-1">
              <span className="inline-flex items-center gap-1">
                <Target size={12} className="text-[#58CC02]" />
                Günlük
              </span>
              <span>
                {todayReviewed}/{state.settings.dailyGoal}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#58CC02] transition-all duration-300"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>

          {/* Streak */}
          <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-[#FFC800]/15 border border-[#FFC800]/30 text-[#FFC800]">
            <Flame size={17} fill="currentColor" />
            <span className="text-sm font-black">{state.streak.currentStreak}</span>
          </div>
        </div>

        {/* Weekly Mon-Sun Activity Dots */}
        <div className="flex items-center justify-between px-1">
          {weekDates.map((iso, idx) => {
            const done = activeSet.has(iso);
            const isToday = iso === today;
            return (
              <div key={iso} className="flex flex-col items-center gap-0.5">
                <span
                  className={`text-[10px] font-bold ${
                    isToday ? 'text-[#58CC02]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {DAY_LABELS[idx]}
                </span>
                <div
                  className={`h-2 w-5 rounded-full transition-colors ${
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
      </div>
    </header>
  );
}
