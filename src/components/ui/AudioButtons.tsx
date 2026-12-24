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
      ? 'h-14 w-14 rounded-2xl'
      : size === 'sm'
      ? 'h-9 w-9 rounded-xl'
      : 'h-11 w-11 rounded-xl';

  const iconSize = size === 'lg' ? 26 : size === 'sm' ? 16 : 20;

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={play(1.0)}
        aria-label="Normal hızda dinle"
        title="Normal hızda dinle"
        className={`${dims} inline-flex items-center justify-center bg-[#1CB0F6] hover:bg-[#2EC0FF] text-[#131F24] border-b-4 border-[#1899D6] active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer`}
      >
        <Volume2 size={iconSize} strokeWidth={2.5} />
      </button>
      <button
        type="button"
        onClick={play(0.62)}
        aria-label="Yavaş hızda dinle"
        title="Yavaş hızda dinle (kaplumbağa modu)"
        className={`${dims} inline-flex items-center justify-center bg-[var(--bg-elevated)] hover:bg-[#1CB0F6]/20 text-[#1CB0F6] border-2 border-[var(--border-subtle)] border-b-4 active:border-b-2 active:translate-y-0.5 transition-all cursor-pointer`}
      >
        <Turtle size={iconSize} strokeWidth={2.3} />
      </button>
    </div>
  );
}
