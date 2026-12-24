import { useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import type { Word } from '../../types/vocab';
import { GenderBadge } from '../ui/GenderBadge';
import { AudioButtons } from '../ui/AudioButtons';
import { ConjugationPeek } from './ConjugationPeek';
import { useApp } from '../../context/AppContext';

interface Flashcard3DProps {
  word: Word;
  flipped: boolean;
  onFlip: () => void;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

export function Flashcard3D({
  word,
  flipped,
  onFlip,
  onSwipeLeft,
  onSwipeRight,
}: Flashcard3DProps) {
  const { state } = useApp();
  const startX = useRef<number | null>(null);
  const [dragX, setDragX] = useState(0);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!flipped) return;
    startX.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!flipped || startX.current === null) return;
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > 10) {
      setDragX(Math.max(-130, Math.min(130, dx)));
    }
  };

  const handlePointerEnd = () => {
    if (startX.current === null) return;
    if (dragX > 85) {
      setDragX(0);
      startX.current = null;
      onSwipeRight();
      return;
    }
    if (dragX < -85) {
      setDragX(0);
      startX.current = null;
      onSwipeLeft();
      return;
    }
    setDragX(0);
    startX.current = null;
  };

  const swipeGlow =
    dragX > 35
      ? 'ring-4 ring-[#58CC02]/70'
      : dragX < -35
      ? 'ring-4 ring-[#FF4B4B]/70'
      : '';

  const wordColorClass =
    word.gender === 'm'
      ? 'text-[#1CB0F6]'
      : word.gender === 'f'
      ? 'text-[#FF6B8B]'
      : 'text-[var(--text-primary)]';

  return (
    <div
      className="perspective-1000 w-full select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      style={{
        transform: `translateX(${dragX}px) rotate(${dragX * 0.05}deg)`,
        transition: dragX === 0 ? 'transform 0.25s ease-out' : 'none',
      }}
    >
      {/* Swipe indicator pills */}
      {flipped && dragX > 35 && (
        <div className="mb-2 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-[#58CC02] text-[#131F24] text-xs font-black">
            BİLİYORUM →
          </span>
        </div>
      )}
      {flipped && dragX < -35 && (
        <div className="mb-2 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-[#FF4B4B] text-white text-xs font-black">
            ← TEKRAR ET
          </span>
        </div>
      )}

      <div
        onClick={() => {
          if (Math.abs(dragX) < 12) onFlip();
        }}
        className={`relative w-full min-h-[340px] preserve-3d transition-transform duration-500 cursor-pointer rounded-3xl ${
          flipped ? 'rotate-y-180' : ''
        } ${swipeGlow}`}
      >
        {/* FRONT FACE */}
        <div className="absolute inset-0 backface-hidden rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] border-b-[6px] p-6 flex flex-col items-center justify-between shadow-lg">
          <div className="w-full flex items-center justify-between">
            <GenderBadge gender={word.gender} pos={word.pos} />
            <span className="text-xs font-extrabold text-[var(--text-secondary)]">
              {word.unit === 'custom' ? 'Özel' : `Unit ${word.unit}`}
            </span>
          </div>

          <div className="flex flex-col items-center text-center gap-3 my-4">
            <h2 className={`text-4xl font-black tracking-tight ${wordColorClass}`}>
              {word.es}
            </h2>
            {word.phonetic && (
              <span className="text-sm font-bold text-[var(--text-secondary)] bg-[var(--bg-elevated)] px-3 py-1 rounded-full">
                /{word.phonetic}/
              </span>
            )}
            <div className="mt-2">
              <AudioButtons text={word.es} size="md" stopPropagation />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--text-secondary)]">
            <RotateCw size={14} />
            <span>Anlamı & cümleyi görmek için dokun</span>
          </div>
        </div>

        {/* BACK FACE */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-[var(--bg-card)] border-2 border-[#1CB0F6]/50 border-b-[6px] p-5 flex flex-col justify-between shadow-lg overflow-y-auto">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className={`text-xl font-black ${wordColorClass}`}>{word.es}</span>
              <AudioButtons text={word.es} size="sm" stopPropagation />
            </div>

            <div className="rounded-2xl bg-[var(--bg-elevated)] p-3.5 mb-3">
              <div className="text-xl font-black text-[var(--text-primary)]">{word.en}</div>
              {state.settings.showTurkishHints && (
                <div className="text-sm font-bold text-[#FFC800] mt-0.5">
                  🇹🇷 {word.tr}
                </div>
              )}
            </div>

            {/* Example sentence */}
            <div className="rounded-2xl bg-[var(--bg-app)] border border-[var(--border-subtle)] p-3.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-extrabold text-[var(--text-primary)] leading-snug">
                  “{word.exampleEs}”
                </p>
                <AudioButtons text={word.exampleEs} size="sm" stopPropagation />
              </div>
              <p className="text-xs font-bold text-[var(--text-secondary)] mt-1.5">
                {word.exampleEn}
              </p>
              {state.settings.showTurkishHints && (
                <p className="text-xs font-bold text-[#FFC800]/90 mt-0.5">
                  {word.exampleTr}
                </p>
              )}
            </div>

            {word.conjugation && <ConjugationPeek conjugation={word.conjugation} />}
          </div>

          <p className="text-[11px] font-bold text-center text-[var(--text-secondary)] mt-3">
            Sola kaydır: Tekrar · Sağa kaydır: İyi · veya aşağıdan puanla
          </p>
        </div>
      </div>
    </div>
  );
}
