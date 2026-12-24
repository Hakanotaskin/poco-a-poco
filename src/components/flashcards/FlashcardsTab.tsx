import { useEffect, useMemo, useState, useCallback } from 'react';
import { Headphones, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isDueWord, sortWordsForReview, type ReviewQuality } from '../../lib/srs';
import { playChime } from '../../lib/soundEffects';
import { speakSpanish, stopSpeaking } from '../../lib/speech';
import { Flashcard3D } from './Flashcard3D';
import { ShadowingPlayer } from './ShadowingPlayer';
import { TactileButton } from '../ui/TactileButton';

type CardFilter = 'due' | 'weak' | 'all' | number;

export function FlashcardsTab() {
  const { state, activeWords, weakWords, today, recordReview } = useApp();
  const [filter, setFilter] = useState<CardFilter>('due');
  const [flipped, setFlipped] = useState(false);
  const [shadowing, setShadowing] = useState(false);
  const [sessionDoneCount, setSessionDoneCount] = useState(0);
  const [queueOffset, setQueueOffset] = useState(0);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const deck = useMemo(() => {
    let base = activeWords;
    if (filter === 'weak') {
      base = weakWords;
    } else if (filter === 'due') {
      const due = activeWords.filter((w) => isDueWord(state.progress[w.id], today));
      base = due.length > 0 ? due : activeWords;
    } else if (typeof filter === 'number') {
      base = activeWords.filter((w) => w.unit === filter);
    }
    return sortWordsForReview(base, state.progress, today);
  }, [activeWords, weakWords, filter, state.progress, today]);

  const currentWord = deck.length > 0 ? deck[queueOffset % deck.length] : null;

  const handleFlip = useCallback(() => {
    setFlipped((f) => {
      const next = !f;
      playChime('flip', state.settings.soundEffects);
      if (next && currentWord) {
        speakSpanish(currentWord.exampleEs, { accent: state.settings.accent });
      }
      return next;
    });
  }, [currentWord, state.settings.accent, state.settings.soundEffects]);

  const handleRate = useCallback(
    (quality: ReviewQuality) => {
      if (!currentWord) return;
      recordReview(currentWord.id, quality);
      playChime(quality === 1 ? 'wrong' : 'correct', state.settings.soundEffects);
      setFlipped(false);
      setSessionDoneCount((c) => c + 1);
      if (quality === 1) {
        setQueueOffset((o) => o + 1);
      } else {
        setQueueOffset(0);
      }
    },
    [currentWord, recordReview, state.settings.soundEffects]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shadowing) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (flipped) {
        if (e.key === '1') handleRate(1);
        else if (e.key === '2') handleRate(3);
        else if (e.key === '3') handleRate(4);
        else if (e.key === '4') handleRate(5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipped, handleFlip, handleRate, shadowing]);

  if (shadowing) {
    return <ShadowingPlayer words={deck} onClose={() => setShadowing(false)} />;
  }

  return (
    <div className="space-y-4">
      {/* Sleek single-row filter strip + Shadowing button */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {[
            { id: 'due' as CardFilter, label: 'Bugün', accent: false },
            ...(weakWords.length > 0
              ? [{ id: 'weak' as CardFilter, label: `Kurtar (${weakWords.length})`, accent: true }]
              : []),
            { id: 'all' as CardFilter, label: `Tümü (${activeWords.length})`, accent: false },
            ...state.enabledUnits.map((u) => ({
              id: u as CardFilter,
              label: `U${u}`,
              accent: false,
            })),
          ].map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={String(chip.id)}
                type="button"
                onClick={() => {
                  setFilter(chip.id);
                  setFlipped(false);
                  setQueueOffset(0);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-[12px] font-bold border transition-colors cursor-pointer ${
                  active
                    ? chip.accent
                      ? 'bg-[#FF4B4B] text-white border-[#FF4B4B]'
                      : 'bg-[#1CB0F6] text-[#131F24] border-[#1CB0F6]'
                    : chip.accent
                    ? 'bg-[#FF4B4B]/12 text-[#FF4B4B] border-[#FF4B4B]/35'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShadowing(true)}
          disabled={deck.length === 0}
          title="Eller Serbest Dinle & Tekrarla Modu"
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-bold bg-[#CE82FF]/15 text-[#CE82FF] border border-[#CE82FF]/35 hover:bg-[#CE82FF]/25 transition-colors cursor-pointer disabled:opacity-40"
        >
          <Headphones size={14} />
          <span>Dinle</span>
        </button>
      </div>

      {/* Main Card */}
      {currentWord ? (
        <div className="space-y-3.5">
          <Flashcard3D
            word={currentWord}
            flipped={flipped}
            onFlip={handleFlip}
            onSwipeLeft={() => handleRate(1)}
            onSwipeRight={() => handleRate(4)}
          />

          {/* Rating Controls */}
          {!flipped ? (
            <TactileButton variant="blue" size="lg" fullWidth onClick={handleFlip}>
              Kartı Çevir
            </TactileButton>
          ) : (
            <div className="grid grid-cols-4 gap-2 animate-pop">
              <TactileButton variant="red" size="sm" onClick={() => handleRate(1)}>
                Tekrar
              </TactileButton>
              <TactileButton variant="amber" size="sm" onClick={() => handleRate(3)}>
                Zor
              </TactileButton>
              <TactileButton variant="green" size="sm" onClick={() => handleRate(4)}>
                İyi
              </TactileButton>
              <TactileButton variant="blue" size="sm" onClick={() => handleRate(5)}>
                Kolay
              </TactileButton>
            </div>
          )}

          {sessionDoneCount > 0 && (
            <div className="flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#58CC02]">
              <CheckCircle2 size={14} />
              <span>Bu oturumda {sessionDoneCount} kart tekrar edildi</span>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-7 text-center space-y-3">
          <p className="text-base font-bold">Bu filtrede kelime yok 🎉</p>
          <p className="text-[13px] font-medium text-[var(--text-secondary)]">
            Başka bir filtre seçebilir veya Pratik sekmesine geçebilirsin.
          </p>
          <TactileButton variant="blue" onClick={() => setFilter('all')}>
            <RotateCcw size={15} />
            Tüm Kelimeleri Göster
          </TactileButton>
        </div>
      )}
    </div>
  );
}
