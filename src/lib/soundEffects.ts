export type ChimeKind = 'correct' | 'wrong' | 'flip' | 'complete';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.12
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(peakGain, ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playChime(kind: ChimeKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (kind === 'correct') {
      playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.14); // C5
      playTone(ctx, 659.25, 0.08, 0.18, 'triangle', 0.14); // E5
    } else if (kind === 'wrong') {
      playTone(ctx, 260, 0, 0.14, 'sawtooth', 0.08);
      playTone(ctx, 200, 0.11, 0.18, 'sawtooth', 0.08);
    } else if (kind === 'flip') {
      playTone(ctx, 420, 0, 0.06, 'sine', 0.07);
    } else if (kind === 'complete') {
      playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.13);
      playTone(ctx, 659.25, 0.1, 0.12, 'triangle', 0.13);
      playTone(ctx, 783.99, 0.2, 0.14, 'triangle', 0.14);
      playTone(ctx, 1046.5, 0.32, 0.28, 'triangle', 0.14);
    }
  } catch {
    // Ignore audio context errors
  }
}
