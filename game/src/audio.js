// audio.js — tiny WebAudio bleeps synthesized in code. No audio files.
// The context is created on the first user gesture, so autoplay rules and
// muted tabs are both fine; every call is wrapped so sound can never break play.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = !!value;
}
export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch (err) {
    return null;
  }
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain || 0.08, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.05); },
  draw() { tone(520, 0.09, 'sine', 0.04, 780); },
  play() { tone(392, 0.12, 'triangle', 0.07, 587); },
  hit() { tone(180, 0.16, 'sawtooth', 0.09, 70); tone(90, 0.2, 'square', 0.05, 50); },
  block() { tone(240, 0.14, 'triangle', 0.08, 320); },
  burn() { tone(900, 0.25, 'sawtooth', 0.04, 300); },
  hurt() { tone(140, 0.25, 'sawtooth', 0.1, 60); },
  heal() { tone(523, 0.2, 'sine', 0.06); tone(784, 0.28, 'sine', 0.06, null, 0.1); },
  gold() { tone(988, 0.1, 'square', 0.04); tone(1319, 0.16, 'square', 0.04, null, 0.08); },
  reward() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, null, i * 0.09)); },
  death() { tone(320, 0.5, 'sawtooth', 0.07, 40); },
  win() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.07, null, i * 0.18)); },
};
