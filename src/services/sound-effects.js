// Zero-dependency WebAudio API synthesizer for Flight T01 3D Studio
// Produces crisp aerospace & arcade sound effects completely offline

let audioCtx = null;
let enabled = true;

function getCtx() {
  if (typeof window === 'undefined' || !enabled) return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled() {
  return enabled;
}

export function setSoundEnabled(next) {
  enabled = Boolean(next);
}

function playTone({ freq = 440, endFreq = null, duration = 0.14, type = 'sine', gain = 0.12, delay = 0 }) {
  const ctx = getCtx();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
  }

  vol.gain.setValueAtTime(0.001, start);
  vol.gain.linearRampToValueAtTime(gain, start + 0.015);
  vol.gain.exponentialRampToValueAtTime(0.0008, start + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playGemPickup() {
  playTone({ freq: 587.33, endFreq: 880, duration: 0.11, type: 'triangle', gain: 0.14 });
  playTone({ freq: 880, endFreq: 1174.66, duration: 0.14, type: 'sine', gain: 0.1, delay: 0.06 });
}

export function playShieldBlock() {
  playTone({ freq: 320, endFreq: 760, duration: 0.18, type: 'sawtooth', gain: 0.09 });
}

export function playBugHit() {
  playTone({ freq: 180, endFreq: 65, duration: 0.24, type: 'sawtooth', gain: 0.16 });
}

export function playRadarPing() {
  playTone({ freq: 1046.5, endFreq: 980, duration: 0.22, type: 'sine', gain: 0.08 });
}

export function playPromptInjectionAlarm() {
  playTone({ freq: 680, endFreq: 520, duration: 0.18, type: 'square', gain: 0.1, delay: 0 });
  playTone({ freq: 680, endFreq: 520, duration: 0.18, type: 'square', gain: 0.1, delay: 0.22 });
  playTone({ freq: 820, endFreq: 420, duration: 0.26, type: 'sawtooth', gain: 0.11, delay: 0.44 });
}

export function playApproveChime() {
  playTone({ freq: 523.25, duration: 0.12, type: 'sine', gain: 0.11, delay: 0 });
  playTone({ freq: 659.25, duration: 0.18, type: 'sine', gain: 0.12, delay: 0.1 });
}

export function playSwarmSuccess() {
  playTone({ freq: 523.25, duration: 0.12, type: 'triangle', gain: 0.11, delay: 0 });
  playTone({ freq: 659.25, duration: 0.12, type: 'triangle', gain: 0.11, delay: 0.09 });
  playTone({ freq: 783.99, duration: 0.22, type: 'triangle', gain: 0.13, delay: 0.18 });
}
