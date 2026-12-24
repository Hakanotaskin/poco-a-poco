import { useEffect, useMemo, useState, useCallback } from 'react';
import { Headphones, RotateCcw, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isDueWord, sortWordsForReview, type ReviewQuality } from '../../lib/srs';
import { playChime } from '../../lib/soundEffects';
import { speakSpanish } from '../../lib/speech';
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
        // Keep near front to revisit soon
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
      {/* Weak word rescue banner */}
      {weakWords.length > 0 && filter !== 'weak' && (
        <button
          type="button"
          onClick={() => {
            setFilter('weak');
            setFlipped(false);
            setQueueOffset(0);
          }}
          className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#FF4B4B]/15 border-2 border-[#FF4B4B]/40 text-left cursor-pointer hover:bg-[#FF4B4B]/20 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert size={20} className="text-[#FF4B4B] shrink-0" />
            <div>
              <div className="text-sm font-black text-[#FF4B4B]">
                Bugün Kurtar ({weakWords.length} kelime)
              </div>
              <div className="text-xs font-bold text-[var(--text-secondary)]">
                Zorlandığın kelimeleri hızlıca pekiştir
              </div>
            </div>
          </div>
          <span className="text-xs font-black text-[#FF4B4B]">AÇ →</span>
        </button>
      )}

      {/* Filter pills + Shadowing button */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'due' as CardFilter, label: 'Bugün' },
            { id: 'all' as CardFilter, label: `Tümü (${activeWords.length})` },
            ...(weakWords.length > 0
              ? [{ id: 'weak' as CardFilter, label: `Zayıf (${weakWords.length})` }]
              : []),
            ...state.enabledUnits.map((u) => ({ id: u as CardFilter, label: `U${u}` })),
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
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1CB0F6] text-[#131F24] border-[#1899D6]'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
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
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-[#CE82FF]/20 text-[#CE82FF] border-2 border-[#CE82FF]/40 hover:bg-[#CE82FF]/30 transition-colors cursor-pointer disabled:opacity-40"
        >
          <Headphones size={15} />
          <span>Dinle</span>
        </button>
      </div>

      {/* Card Area */}
      {currentWord ? (
        <>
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
              KARTI ÇEVİR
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
            <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#58CC02]">
              <CheckCircle2 size={14} />
              <span>Bu oturumda {sessionDoneCount} kart tekrar edildi</span>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] p-8 text-center space-y-3">
          <p className="text-lg font-black">Bu filtrede kelime yok 🎉</p>
          <p className="text-sm font-bold text-[var(--text-secondary)]">
            Harika! Başka bir filtre seçebilir veya Pratik sekmesine geçebilirsin.
          </p>
          <TactileButton variant="blue" onClick={() => setFilter('all')}>
            <RotateCcw size={16} />
            Tüm Kelimeleri Göster
          </TactileButton>
        </div>
      )}
    </div>
  );
}
