import { useMemo, useState } from 'react';
import type { MatchPairsQuestionData } from '../../lib/questionGenerator';
import { speakSpanish } from '../../lib/speech';
import { playChime } from '../../lib/soundEffects';
import { useApp } from '../../context/AppContext';

interface Props {
  question: MatchPairsQuestionData;
  locked: boolean;
  onComplete: (hadMistake: boolean) => void;
}

export function MatchPairsQuestion({ question, locked, onComplete }: Props) {
  const { state } = useApp();
  const [selectedEs, setSelectedEs] = useState<string | null>(null);
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [hadMistake, setHadMistake] = useState(false);

  const shuffledEn = useMemo(() => {
    const copy = [...question.pairs];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [question.pairs]);

  const tryMatch = (esId: string | null, enId: string | null) => {
    if (!esId || !enId) return;
    if (esId === enId) {
      playChime('correct', state.settings.soundEffects);
      const next = [...matchedIds, esId];
      setMatchedIds(next);
      setSelectedEs(null);
      setSelectedEn(null);
      if (next.length === question.pairs.length) {
        onComplete(hadMistake);
      }
    } else {
      playChime('wrong', state.settings.soundEffects);
      setHadMistake(true);
      setWrongFlash(`${esId}|${enId}`);
      setTimeout(() => {
        setWrongFlash(null);
        setSelectedEs(null);
        setSelectedEn(null);
      }, 420);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6]">
        Eşleşen çiftlere dokun
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Spanish column */}
        <div className="space-y-2.5">
          {question.pairs.map((p) => {
            const matched = matchedIds.includes(p.id);
            const active = selectedEs === p.id;
            const wrong = wrongFlash?.startsWith(`${p.id}|`);
            return (
              <button
                key={`es-${p.id}`}
                type="button"
                disabled={locked || matched}
                onClick={() => {
                  speakSpanish(p.es, { accent: state.settings.accent });
                  setSelectedEs(p.id);
                  tryMatch(p.id, selectedEn);
                }}
                className={`w-full min-h-[54px] px-3 py-2.5 rounded-2xl font-extrabold text-sm border-2 border-b-4 transition-all cursor-pointer ${
                  matched
                    ? 'opacity-30 bg-[#58CC02]/15 border-[#58CC02]/40 text-[#58CC02]'
                    : wrong
                    ? 'animate-shake bg-[#FF4B4B]/20 border-[#FF4B4B] text-[#FF4B4B]'
                    : active
                    ? 'bg-[#1CB0F6]/20 border-[#1CB0F6] text-[#1CB0F6]'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {p.es}
              </button>
            );
          })}
        </div>

        {/* English column */}
        <div className="space-y-2.5">
          {shuffledEn.map((p) => {
            const matched = matchedIds.includes(p.id);
            const active = selectedEn === p.id;
            const wrong = wrongFlash?.endsWith(`|${p.id}`);
            return (
              <button
                key={`en-${p.id}`}
                type="button"
                disabled={locked || matched}
                onClick={() => {
                  setSelectedEn(p.id);
                  tryMatch(selectedEs, p.id);
                }}
                className={`w-full min-h-[54px] px-3 py-2.5 rounded-2xl font-extrabold text-sm border-2 border-b-4 transition-all cursor-pointer ${
                  matched
                    ? 'opacity-30 bg-[#58CC02]/15 border-[#58CC02]/40 text-[#58CC02]'
                    : wrong
                    ? 'animate-shake bg-[#FF4B4B]/20 border-[#FF4B4B] text-[#FF4B4B]'
                    : active
                    ? 'bg-[#1CB0F6]/20 border-[#1CB0F6] text-[#1CB0F6]'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {p.en}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
