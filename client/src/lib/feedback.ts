/* Sound and vibration cues. */
let ctx: AudioContext | null = null;

/** Must be called from a tap so mobile browsers allow audio. */
export function unlockAudio() {
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx ??= new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

/** Short beep panned left/right to where the obstacle is. */
export function beep(pan = 0, urgent = false) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = urgent ? 'square' : 'sine';
  osc.frequency.value = urgent ? 1040 : 660;

  const length = urgent ? 0.25 : 0.15;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(urgent ? 0.35 : 0.25, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);

  osc.connect(gain);
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    gain.connect(panner).connect(ctx.destination);
  } else {
    gain.connect(ctx.destination);
  }
  osc.start(t);
  osc.stop(t + length + 0.05);
}

function vibrate(pattern: number | number[]) {
  if ('vibrate' in navigator) navigator.vibrate(pattern);
}

export const haptics = {
  tap: () => vibrate(30),
  success: () => vibrate([40, 60, 40]),
  warning: () => vibrate([150, 80, 150]),
  danger: () => vibrate([400, 100, 400, 100, 400]),
};
