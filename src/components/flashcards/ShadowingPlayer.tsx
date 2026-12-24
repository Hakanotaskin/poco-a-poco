import { useEffect, useState, useRef } from 'react';
import { Headphones, Pause, Play, SkipForward, X } from 'lucide-react';
import type { Word } from '../../types/vocab';
import { speakSpanish, stopSpeaking } from '../../lib/speech';
import { useApp } from '../../context/AppContext';
import { TactileButton } from '../ui/TactileButton';

interface ShadowingPlayerProps {
  words: Word[];
  onClose: () => void;
}

type Phase = 'word' | 'pause_word' | 'sentence' | 'pause_sentence';

export function ShadowingPlayer({ words, onClose }: ShadowingPlayerProps) {
  const { state } = useApp();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState<Phase>('word');
  const timerRef = useRef<number | null>(null);

  const current = words[index];

  useEffect(() => {
    if (!playing || !current) {
      stopSpeaking();
      if (timerRef.current) window.clearTimeout(timerRef.current);
      return;
    }

    let cancelled = false;

    const runStep = () => {
      if (cancelled) return;
      if (phase === 'word') {
        let advanced = false;
        const advance = () => {
          if (cancelled || advanced) return;
          advanced = true;
          if (timerRef.current) window.clearTimeout(timerRef.current);
          setPhase('pause_word');
        };
        // Fallback timeout if iOS Safari drops speechSynthesis onend
        timerRef.current = window.setTimeout(advance, 5500);
        speakSpanish(current.es, {
          rate: 0.9,
          accent: state.settings.accent,
          onEnd: advance,
        });
      } else if (phase === 'pause_word') {
        timerRef.current = window.setTimeout(() => {
          if (!cancelled) setPhase('sentence');
        }, 2300);
      } else if (phase === 'sentence') {
        let advanced = false;
        const advance = () => {
          if (cancelled || advanced) return;
          advanced = true;
          if (timerRef.current) window.clearTimeout(timerRef.current);
          setPhase('pause_sentence');
        };
        timerRef.current = window.setTimeout(advance, 8500);
        speakSpanish(current.exampleEs, {
          rate: 0.85,
          accent: state.settings.accent,
          onEnd: advance,
        });
      } else if (phase === 'pause_sentence') {
        timerRef.current = window.setTimeout(() => {
          if (!cancelled) {
            setIndex((i) => (i + 1) % words.length);
            setPhase('word');
          }
        }, 2800);
      }
    };

    runStep();

    return () => {
      cancelled = true;
      stopSpeaking();
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [playing, phase, index, current, state.settings.accent, words.length]);

  if (!current) return null;

  const phaseLabel: Record<Phase, string> = {
    word: 'Kelime okunuyor...',
    pause_word: 'Şimdi sen sesli tekrar et 🗣️',
    sentence: 'Örnek cümle okunuyor...',
    pause_sentence: 'Cümleyi sesli tekrar et 🗣️',
  };

  return (
    <div className="rounded-3xl bg-[var(--bg-card)] border-2 border-[#1CB0F6]/50 p-5 space-y-5 animate-pop">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-[#1CB0F6] font-black text-sm">
          <Headphones size={18} />
          <span>Dinle & Tekrarla ({index + 1}/{words.length})</span>
        </div>
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onClose();
          }}
          className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-pointer"
          aria-label="Kapat"
        >
          <X size={20} />
        </button>
      </div>

      <div className="text-center space-y-3 py-4">
        <span
          className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold ${
            phase.startsWith('pause')
              ? 'bg-[#58CC02]/20 text-[#58CC02]'
              : 'bg-[#1CB0F6]/20 text-[#1CB0F6]'
          }`}
        >
          {phaseLabel[phase]}
        </span>

        <h2 className="text-3xl font-black text-[var(--text-primary)]">{current.es}</h2>
        <p className="text-base font-bold text-[var(--text-secondary)]">
          {current.en}
          {state.settings.showTurkishHints ? ` · ${current.tr}` : ''}
        </p>

        <div className="rounded-2xl bg-[var(--bg-elevated)] p-3.5 text-sm">
          <p className="font-extrabold text-[var(--text-primary)]">“{current.exampleEs}”</p>
          <p className="text-xs font-bold text-[var(--text-secondary)] mt-1">
            {current.exampleEn}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <TactileButton
          variant={playing ? 'amber' : 'green'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
          {playing ? 'Duraklat' : 'Devam Et'}
        </TactileButton>
        <TactileButton
          variant="surface"
          onClick={() => {
            stopSpeaking();
            setIndex((i) => (i + 1) % words.length);
            setPhase('word');
          }}
        >
          <SkipForward size={18} />
          Sonraki
        </TactileButton>
      </div>
    </div>
  );
}
