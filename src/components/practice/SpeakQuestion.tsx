import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import type { SpeakQuestionData } from '../../lib/questionGenerator';
import { AudioButtons } from '../ui/AudioButtons';
import { startSpanishListening, isSpeechRecognitionSupported } from '../../lib/speech';
import { useApp } from '../../context/AppContext';

interface Props {
  question: SpeakQuestionData;
  locked: boolean;
  transcript: string;
  onTranscript: (text: string) => void;
  onSkip: () => void;
}

export function SpeakQuestion({
  question,
  locked,
  transcript,
  onTranscript,
  onSkip,
}: Props) {
  const { state } = useApp();
  const [listening, setListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const cancelRef = useRef<(() => void) | null>(null);
  const supported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      cancelRef.current?.();
      cancelRef.current = null;
    };
  }, []);

  const toggleMic = () => {
    if (locked) return;
    if (listening) {
      cancelRef.current?.();
      setListening(false);
      return;
    }

    setErrorMsg(null);
    setListening(true);
    cancelRef.current = startSpanishListening({
      accent: state.settings.accent,
      onResult: (heard) => {
        setListening(false);
        onTranscript(heard);
      },
      onError: (reason) => {
        setListening(false);
        if (reason === 'not-allowed') {
          setErrorMsg('Mikrofon izni verilmedi. Aşağıdan geçebilirsin.');
        } else if (reason === 'unsupported') {
          setErrorMsg('Bu tarayıcı ses tanımayı desteklemiyor.');
        } else {
          setErrorMsg('Ses algılanamadı, tekrar deneyebilirsin.');
        }
      },
      onEnd: () => setListening(false),
    });
  };

  return (
    <div className="space-y-5">
      <div className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6]">
        Sesli olarak söyle (Telaffuz)
      </div>

      <div className="rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] p-6 text-center space-y-3">
        <h2 className="text-2xl font-black text-[var(--text-primary)]">{question.targetText}</h2>
        <p className="text-sm font-bold text-[var(--text-secondary)]">{question.translationEn}</p>
        {state.settings.showTurkishHints && (
          <p className="text-xs font-bold text-[#FFC800]">🇹🇷 {question.translationTr}</p>
        )}
        <div className="pt-1">
          <AudioButtons text={question.targetText} size="sm" />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          disabled={locked || !supported}
          onClick={toggleMic}
          className={`w-full min-h-[60px] rounded-2xl font-black text-base inline-flex items-center justify-center gap-2.5 border-2 border-b-4 transition-all cursor-pointer ${
            listening
              ? 'bg-[#FF4B4B]/20 border-[#FF4B4B] text-[#FF4B4B] animate-pulse'
              : 'bg-[#1CB0F6]/15 border-[#1CB0F6] text-[#1CB0F6] hover:bg-[#1CB0F6]/25'
          } disabled:opacity-45`}
        >
          {listening ? <MicOff size={22} /> : <Mic size={22} />}
          <span>{listening ? 'Dinleniyor... Konuş!' : 'Mikrofona Dokun ve Söyle'}</span>
        </button>

        {transcript && (
          <div className="text-sm font-bold text-[var(--text-secondary)]">
            Algılanan: <span className="text-[var(--text-primary)]">“{transcript}”</span>
          </div>
        )}

        {errorMsg && <p className="text-xs font-bold text-[#FFC800] text-center">{errorMsg}</p>}

        {!locked && (
          <button
            type="button"
            onClick={onSkip}
            className="text-xs font-extrabold text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 py-1 cursor-pointer"
          >
            Şu an konuşamıyorum (Geç)
          </button>
        )}
      </div>
    </div>
  );
}
