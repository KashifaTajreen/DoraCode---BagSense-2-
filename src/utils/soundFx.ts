// Lightweight Web Audio API synthesizer for futuristic gadget sound effects
let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0
) {
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const startTime = ctx.currentTime + delay;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playScanStartSound(muted: boolean) {
  if (muted) return;
  playTone(520, 0.14, 'sine', 0.07, 0);
  playTone(780, 0.16, 'sine', 0.07, 0.09);
  playTone(1040, 0.2, 'triangle', 0.06, 0.18);
}

export function playScanCompleteSound(muted: boolean, allReady: boolean) {
  if (muted) return;
  if (allReady) {
    // Cheerful futuristic Doraemon-inspired fanfare
    playTone(587.33, 0.15, 'triangle', 0.09, 0);
    playTone(739.99, 0.15, 'triangle', 0.09, 0.11);
    playTone(880, 0.18, 'triangle', 0.1, 0.22);
    playTone(1174.66, 0.38, 'sine', 0.11, 0.34);
  } else {
    // Gentle alert chime for missing items
    playTone(660, 0.14, 'sine', 0.07, 0);
    playTone(493.88, 0.22, 'sine', 0.07, 0.14);
  }
}

export function playTagRingSound(muted: boolean) {
  if (muted) return;
  playTone(1320, 0.12, 'sine', 0.08, 0);
  playTone(1568, 0.12, 'sine', 0.08, 0.13);
  playTone(1320, 0.12, 'sine', 0.08, 0.26);
  playTone(1568, 0.18, 'sine', 0.09, 0.39);
}

export function playClickChirp(muted: boolean) {
  if (muted) return;
  playTone(880, 0.06, 'sine', 0.04, 0);
}
