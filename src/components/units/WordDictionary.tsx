import { useMemo, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getMasteryLevel } from '../../lib/srs';
import { AudioButtons } from '../ui/AudioButtons';

export function WordDictionary() {
  const { state, activeWords, deleteCustomWord } = useApp();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeWords;
    return activeWords.filter(
      (w) =>
        w.es.toLowerCase().includes(q) ||
        w.en.toLowerCase().includes(q) ||
        w.tr.toLowerCase().includes(q)
    );
  }, [activeWords, query]);

  const masteryPill = (level: 'new' | 'learning' | 'strong') => {
    if (level === 'strong')
      return 'bg-[#58CC02]/20 text-[#58CC02]';
    if (level === 'learning')
      return 'bg-[#FFC800]/20 text-[#FFC800]';
    return 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]';
  };

  const masteryText = {
    new: 'Yeni',
    learning: 'Öğreniliyor',
    strong: 'Güçlü',
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="İspanyolca, İngilizce veya Türkçe ara..."
          className="w-full min-h-[46px] pl-10 pr-4 py-2 rounded-2xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] focus:border-[#1CB0F6] outline-none text-sm font-bold text-[var(--text-primary)]"
        />
      </div>

      <div className="text-xs font-extrabold text-[var(--text-secondary)] px-1">
        {filtered.length} kelime gösteriliyor
      </div>

      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 text-center text-sm font-medium text-[var(--text-secondary)]">
            “{query}” için eşleşen kelime bulunamadı.
          </div>
        )}
        {filtered.map((w) => {
          const level = getMasteryLevel(state.progress[w.id]);
          const esColor =
            w.gender === 'm'
              ? 'text-[#1CB0F6]'
              : w.gender === 'f'
              ? 'text-[#FF6B8B]'
              : 'text-[var(--text-primary)]';

          return (
            <div
              key={w.id}
              className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`font-black text-base ${esColor}`}>{w.es}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${masteryPill(
                      level
                    )}`}
                  >
                    {masteryText[level]}
                  </span>
                  <span className="text-[10px] font-bold text-[var(--text-secondary)]">
                    {w.unit === 'custom' ? 'Özel' : `U${w.unit}`}
                  </span>
                </div>
                <div className="text-xs font-bold text-[var(--text-secondary)] mt-0.5">
                  {w.en}
                  {state.settings.showTurkishHints ? ` · 🇹🇷 ${w.tr}` : ''}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <AudioButtons text={w.es} size="sm" />
                {w.unit === 'custom' && (
                  <button
                    type="button"
                    onClick={() => deleteCustomWord(w.id)}
                    aria-label="Kelimeyi sil"
                    className="h-9 w-9 rounded-xl inline-flex items-center justify-center bg-[#FF4B4B]/15 text-[#FF4B4B] hover:bg-[#FF4B4B]/25 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
