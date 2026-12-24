import { Volume2, Turtle } from 'lucide-react';
import { speakSpanish } from '../../lib/speech';
import { useApp } from '../../context/AppContext';

interface AudioButtonsProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  stopPropagation?: boolean;
}

export function AudioButtons({
  text,
  size = 'md',
  stopPropagation = false,
}: AudioButtonsProps) {
  const { state } = useApp();

  const play = (rate: number) => (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    speakSpanish(text, { rate, accent: state.settings.accent });
  };

  const dims =
    size === 'lg'
      ? 'h-12 w-12 rounded-2xl'
      : size === 'sm'
      ? 'h-10 w-10 rounded-xl'
      : 'h-11 px-3.5 rounded-xl';

  const iconSize = size === 'lg' ? 22 : size === 'sm' ? 16 : 18;

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={play(1.0)}
        aria-label="Normal hızda dinle"
        title="Normal hızda dinle"
        className={`${dims} inline-flex items-center justify-center gap-1.5 bg-[#1CB0F6]/15 hover:bg-[#1CB0F6]/25 text-[#1CB0F6] border border-[#1CB0F6]/35 active:scale-95 transition-all cursor-pointer`}
      >
        <Volume2 size={iconSize} strokeWidth={2.2} />
        {size === 'md' && <span className="text-xs font-bold">Dinle</span>}
      </button>
      <button
        type="button"
        onClick={play(0.62)}
        aria-label="Yavaş hızda dinle"
        title="Yavaş hızda dinle (kaplumbağa modu)"
        className={`${dims} inline-flex items-center justify-center gap-1.5 bg-[var(--bg-elevated)] hover:bg-[#1CB0F6]/15 text-[var(--text-secondary)] hover:text-[#1CB0F6] border border-[var(--border-subtle)] active:scale-95 transition-all cursor-pointer`}
      >
        <Turtle size={iconSize} strokeWidth={2.1} />
        {size === 'md' && <span className="text-xs font-bold">Yavaş</span>}
      </button>
    </div>
  );
}
