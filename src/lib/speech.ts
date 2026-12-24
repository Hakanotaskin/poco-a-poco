type SpanishAccent = 'es-ES' | 'es-MX';

let cachedVoices: SpeechSynthesisVoice[] = [];
// Keep active utterance referenced to avoid WebKit/iOS GC dropping onend
let activeUtterance: SpeechSynthesisUtterance | null = null;

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    loadVoices();
  });
}

function pickSpanishVoice(accent: SpanishAccent): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (voices.length === 0) return null;

  const exact = voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase());
  if (exact) return exact;

  const anySpanish = voices.find((v) => v.lang.toLowerCase().startsWith('es'));
  return anySpanish ?? null;
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors on restricted platforms
  }
}

export function speakSpanish(
  text: string,
  opts?: { rate?: number; accent?: SpanishAccent; onEnd?: () => void }
): void {
  const rate = opts?.rate ?? 1.0;
  const accent = opts?.accent ?? 'es-ES';
  const onEnd = opts?.onEnd;

  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    activeUtterance = utterance;
    utterance.lang = accent;
    utterance.rate = rate;
    const voice = pickSpanishVoice(accent);
    if (voice) utterance.voice = voice;
    const finish = () => {
      if (activeUtterance === utterance) activeUtterance = null;
      onEnd?.();
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    window.speechSynthesis.speak(utterance);
  } catch {
    activeUtterance = null;
    onEnd?.();
  }
}

interface MinimalSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => MinimalSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function startSpanishListening(opts: {
  accent: SpanishAccent;
  onResult: (transcript: string) => void;
  onError: (reason: string) => void;
  onEnd?: () => void;
}): () => void {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    opts.onError('unsupported');
    opts.onEnd?.();
    return () => {};
  }

  try {
    const recognition = new Ctor();
    recognition.lang = opts.accent;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) {
        opts.onResult(transcript);
      } else {
        opts.onError('no-speech');
      }
    };

    recognition.onerror = (event) => {
      opts.onError(event.error || 'error');
    };

    recognition.onend = () => {
      opts.onEnd?.();
    };

    recognition.start();

    return () => {
      try {
        recognition.abort();
      } catch {
        // Ignore
      }
    };
  } catch {
    opts.onError('start-failed');
    opts.onEnd?.();
    return () => {};
  }
}
