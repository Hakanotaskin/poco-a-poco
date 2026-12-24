import { useState } from 'react';
import { Headphones, Mic, ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  generatePracticeSession,
  type PracticeMode,
  type PracticeQuestion,
} from '../../lib/questionGenerator';
import { isSpeechRecognitionSupported } from '../../lib/speech';
import { PracticeSession } from './PracticeSession';
import { TactileButton } from '../ui/TactileButton';

export function PracticeTab() {
  const { state, activeWords, weakWords, dueCount, today } = useApp();
  const [activeSession, setActiveSession] = useState<{
    mode: PracticeMode;
    count: number;
    questions: PracticeQuestion[];
    key: number;
  } | null>(null);

  const micAvailable = state.settings.micEnabled && isSpeechRecognitionSupported();

  const startMode = (mode: PracticeMode, count: number) => {
    const questions = generatePracticeSession({
      words: activeWords,
      progressMap: state.progress,
      count,
      mode,
      micEnabled: micAvailable,
      today,
    });
    if (questions.length === 0) return;
    setActiveSession({ mode, count, questions, key: Date.now() });
  };

  if (activeSession) {
    return (
      <PracticeSession
        key={activeSession.key}
        initialQuestions={activeSession.questions}
        onExit={() => setActiveSession(null)}
        onRestart={() => startMode(activeSession.mode, activeSession.count)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Hero Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#58CC02]/20 via-[var(--bg-card)] to-[#1CB0F6]/15 border-2 border-[#58CC02]/40 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#58CC02]/20 text-[#58CC02] text-xs font-black mb-2">
              GÜNLÜK PRATİK
            </span>
            <h1 className="text-2xl font-black tracking-tight">
              Duolingo Tarzı Karışık Seans
            </h1>
            <p className="text-sm font-bold text-[var(--text-secondary)] mt-1">
              Boşluk doldurma, dinleme, eşleştirme, yazma ve telaffuz — 10 soru (~4 dk)
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[#58CC02]/20 text-[#58CC02] shrink-0">
            <Sparkles size={26} />
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-extrabold text-[var(--text-secondary)]">
          <span>📚 {activeWords.length} aktif kelime</span>
          <span>·</span>
          <span>⏰ {dueCount} tekrar bekliyor</span>
        </div>

        <TactileButton
          variant="green"
          size="lg"
          fullWidth
          onClick={() => startMode('mixed', 10)}
        >
          PRATİĞE BAŞLA (10 SORU)
        </TactileButton>
      </div>

      {/* Rescue weak words */}
      {weakWords.length > 0 && (
        <div className="rounded-3xl bg-[#FF4B4B]/10 border-2 border-[#FF4B4B]/40 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#FF4B4B]/20 text-[#FF4B4B]">
              <ShieldAlert size={22} />
            </div>
            <div>
              <h3 className="font-black text-base text-[#FF4B4B]">
                Bugün Kurtar ({weakWords.length})
              </h3>
              <p className="text-xs font-bold text-[var(--text-secondary)]">
                Zorlandığın kelimelerle 5 soruluk hızlı kurtarma
              </p>
            </div>
          </div>
          <TactileButton
            variant="red"
            size="sm"
            onClick={() => startMode('weak', Math.min(5, Math.max(3, weakWords.length)))}
          >
            Başlat
          </TactileButton>
        </div>
      )}

      {/* Focus Modes */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => startMode('listening', 8)}
          className="rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] border-b-4 active:border-b-2 active:translate-y-0.5 p-4 text-left space-y-2 transition-all cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#1CB0F6]/20 text-[#1CB0F6] flex items-center justify-center">
            <Headphones size={22} />
          </div>
          <div className="font-black text-base">Dinleme Odağı</div>
          <p className="text-xs font-bold text-[var(--text-secondary)]">
            Kulak aşinalığı ve cümle anlama (8 soru)
          </p>
        </button>

        <button
          type="button"
          onClick={() => startMode('speaking', 6)}
          className="rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] border-b-4 active:border-b-2 active:translate-y-0.5 p-4 text-left space-y-2 transition-all cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#CE82FF]/20 text-[#CE82FF] flex items-center justify-center">
            <Mic size={22} />
          </div>
          <div className="font-black text-base">Telaffuz Odağı</div>
          <p className="text-xs font-bold text-[var(--text-secondary)]">
            {micAvailable
              ? 'Mikrofonla İspanyolca söyle (6 soru)'
              : 'Sesli dinle & seç pratiği (6 soru)'}
          </p>
        </button>
      </div>
    </div>
  );
}
