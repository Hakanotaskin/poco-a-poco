import { describe, it, expect, vi } from 'vitest';
import {
  speakSpanish,
  stopSpeaking,
  isSpeechRecognitionSupported,
  startSpanishListening,
} from '../speech';
import { playChime } from '../soundEffects';

describe('Speech & Audio graceful degradation', () => {
  it('handles missing speechSynthesis and SpeechRecognition without throwing', () => {
    const onEnd = vi.fn();
    expect(() => speakSpanish('hola', { rate: 0.65, accent: 'es-ES', onEnd })).not.toThrow();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(() => stopSpeaking()).not.toThrow();
    expect(isSpeechRecognitionSupported()).toBe(false);

    const onError = vi.fn();
    const cancel = startSpanishListening({
      accent: 'es-ES',
      onResult: vi.fn(),
      onError,
    });
    expect(onError).toHaveBeenCalledWith('unsupported');
    expect(() => cancel()).not.toThrow();
  });

  it('handles playChime safely when muted or AudioContext is unavailable', () => {
    expect(() => playChime('correct', false)).not.toThrow();
    expect(() => playChime('correct', true)).not.toThrow();
    expect(() => playChime('wrong', true)).not.toThrow();
    expect(() => playChime('flip', true)).not.toThrow();
    expect(() => playChime('complete', true)).not.toThrow();
  });
});
