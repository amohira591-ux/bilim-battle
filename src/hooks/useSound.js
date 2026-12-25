'use client';
import { useCallback } from 'react';
import { useStored } from './useStored';

// Fayl yuklamasdan, WebAudio orqali qisqa tovushlar: [chastota, boshlanish, davomiylik]
const SOUNDS = {
  tick: [[880, 0, 0.05]],
  tap: [[520, 0, 0.07]],
  correct: [[523, 0, 0.11], [659, 0.09, 0.11], [784, 0.18, 0.2]],
  wrong: [[240, 0, 0.16], [180, 0.14, 0.24]],
  go: [[392, 0, 0.1], [784, 0.1, 0.24]],
  win: [[523, 0, 0.14], [659, 0.13, 0.14], [784, 0.26, 0.14], [1047, 0.39, 0.42]],
};
let context;

export function useSound() {
  const [muted, setMuted] = useStored('bb-muted');
  const isMuted = muted === '1';
  const play = useCallback((name) => {
    if (isMuted) return;
    try {
      context ??= new AudioContext();
      if (context.state === 'suspended') context.resume().catch(() => {});
      for (const [frequency, start, length] of SOUNDS[name]) {
        const osc = context.createOscillator();
        const gain = context.createGain();
        const at = context.currentTime + start;
        osc.type = 'triangle';
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.12, at);
        gain.gain.exponentialRampToValueAtTime(0.001, at + length);
        osc.connect(gain).connect(context.destination);
        osc.start(at);
        osc.stop(at + length);
      }
    } catch { /* tovush ixtiyoriy */ }
  }, [isMuted]);
  return { play, muted: isMuted, toggle: () => setMuted(isMuted ? null : '1') };
}
