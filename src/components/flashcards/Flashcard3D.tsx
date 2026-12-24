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
  const justSwipedRef = useRef(false);
  const [dragX, setDragX] = useState(0);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!flipped) return;
    startX.current = e.clientX;
    justSwipedRef.current = false;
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
      justSwipedRef.current = true;
      setDragX(0);
      startX.current = null;
      onSwipeRight();
      return;
    }
    if (dragX < -85) {
      justSwipedRef.current = true;
      setDragX(0);
      startX.current = null;
      onSwipeLeft();
      return;
    }
    if (Math.abs(dragX) > 12) {
      justSwipedRef.current = true;
    }
    setDragX(0);
    startX.current = null;
  };

  const swipeGlow =
    dragX > 35
      ? 'ring-2 ring-[#58CC02]'
      : dragX < -35
      ? 'ring-2 ring-[#FF4B4B]'
      : '';

  const wordColorClass =
    word.gender === 'm'
      ? 'text-[#1CB0F6]'
      : word.gender === 'f'
      ? 'text-[#FF6B8B]'
      : 'text-[var(--text-primary)]';

  return (
    <div
      className="relative perspective-1000 w-full select-none touch-pan-y"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      style={{
        transform: `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`,
        transition: dragX === 0 ? 'transform 0.25s ease-out' : 'none',
      }}
    >
      {flipped && dragX > 35 && (
        <div className="pointer-events-none absolute -top-8 inset-x-0 z-10 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-[#58CC02] text-[#131F24] text-[11px] font-bold shadow-md">
            Biliyorum →
          </span>
        </div>
      )}
      {flipped && dragX < -35 && (
        <div className="pointer-events-none absolute -top-8 inset-x-0 z-10 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-[#FF4B4B] text-white text-[11px] font-bold shadow-md">
            ← Tekrar Et
          </span>
        </div>
      )}

      <div
        onClick={() => {
          if (justSwipedRef.current) {
            justSwipedRef.current = false;
            return;
          }
          if (Math.abs(dragX) < 12) onFlip();
        }}
        className={`relative w-full min-h-[320px] preserve-3d transition-transform duration-500 cursor-pointer rounded-2xl ${
          flipped ? 'rotate-y-180' : ''
        } ${swipeGlow}`}
      >
        {/* FRONT FACE */}
        <div className="absolute inset-0 backface-hidden rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 flex flex-col items-center justify-between shadow-lg">
          <div className="w-full flex items-center justify-between gap-2">
            <GenderBadge gender={word.gender} pos={word.pos} wordEs={word.es} />
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {word.unit === 'custom' ? 'Özel' : `Unit ${word.unit}`}
            </span>
          </div>

          <div className="flex flex-col items-center text-center gap-3 my-4">
            <h2 className={`text-[32px] leading-tight font-extrabold tracking-tight ${wordColorClass}`}>
              {word.es}
            </h2>
            {word.phonetic && (
              <span className="text-[13px] font-medium text-[var(--text-secondary)] bg-[var(--bg-elevated)] px-3 py-0.5 rounded-lg">
                /{word.phonetic}/
              </span>
            )}
            <div className="mt-2">
              <AudioButtons text={word.es} size="md" stopPropagation />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--text-secondary)]">
            <RotateCw size={13} />
            <span>Anlamı görmek için dokun</span>
          </div>
        </div>

        {/* BACK FACE */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-[var(--bg-card)] border border-[#1CB0F6]/45 p-5 flex flex-col justify-between shadow-lg overflow-y-auto">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-lg font-extrabold ${wordColorClass}`}>{word.es}</span>
              <AudioButtons text={word.es} size="sm" stopPropagation />
            </div>

            <div className="rounded-xl bg-[var(--bg-elevated)] px-4 py-3">
              <div className="text-lg font-bold text-[var(--text-primary)]">{word.en}</div>
              {state.settings.showTurkishHints && (
                <div className="text-[13px] font-semibold text-[#FFC800] mt-0.5">
                  🇹🇷 {word.tr}
                </div>
              )}
            </div>

            {/* Example sentence */}
            <div className="rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)]/80 px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[14px] font-bold text-[var(--text-primary)] leading-snug">
                  “{word.exampleEs}”
                </p>
                <AudioButtons text={word.exampleEs} size="sm" stopPropagation />
              </div>
              <p className="text-[12px] font-medium text-[var(--text-secondary)] mt-1.5">
                {word.exampleEn}
              </p>
              {state.settings.showTurkishHints && (
                <p className="text-[12px] font-medium text-[#FFC800]/90 mt-0.5">
                  {word.exampleTr}
                </p>
              )}
            </div>

            {word.conjugation && <ConjugationPeek conjugation={word.conjugation} />}
          </div>

          <p className="text-[11px] font-medium text-center text-[var(--text-secondary)] mt-3">
            Sola kaydır: Tekrar · Sağa kaydır: İyi
          </p>
        </div>
      </div>
    </div>
  );
}
