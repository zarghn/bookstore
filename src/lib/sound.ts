/**
 * Synthesized UI sounds (Web Audio API). No audio files needed.
 * Each function is a no-op when sound is disabled or audio is unavailable.
 */

let ctx: AudioContext | null = null;

function init(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Call once on the first user gesture so later sounds can play. */
export function unlockAudio() {
  init();
}

function blip(c: AudioContext, t: number, f: number, d: number, type: OscillatorType = "triangle", vol = 0.15) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(160, t + d);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + d);
}

export const sfx = {
  lamp(on: boolean, enabled: boolean) {
    const c = enabled ? init() : null;
    if (!c) return;
    const t = c.currentTime;
    blip(c, t, on ? 1100 : 840, 0.045);
    blip(c, t + 0.075, on ? 1540 : 620, 0.06);
  },
  tick(enabled: boolean) {
    const c = enabled ? init() : null;
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(210, t + 0.06);
    g.gain.setValueAtTime(0.03, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + 0.07);
  },
  open(enabled: boolean) {
    const c = enabled ? init() : null;
    if (!c) return;
    const t = c.currentTime;
    [220, 277.18, 329.63].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.04, t + i * 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.45);
      o.connect(g);
      g.connect(c.destination);
      o.start(t + i * 0.03);
      o.stop(t + 0.46);
    });
  },
  page(enabled: boolean) {
    const c = enabled ? init() : null;
    if (!c) return;
    const t = c.currentTime;
    const len = Math.floor(c.sampleRate * 0.16);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 2.2);
      d[i] = (Math.random() * 2 - 1) * env * (i < len * 0.12 ? i / (len * 0.12) : 1);
    }
    const s = c.createBufferSource();
    s.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(1400, t);
    f.frequency.exponentialRampToValueAtTime(3400, t + 0.15);
    f.Q.value = 0.8;
    const g = c.createGain();
    g.gain.value = 0.22;
    s.connect(f);
    f.connect(g);
    g.connect(c.destination);
    s.start(t);
  },
  chime(enabled: boolean) {
    const c = enabled ? init() : null;
    if (!c) return;
    const t = c.currentTime;
    [659.25, 987.77].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.05, t + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.7 + i * 0.09);
      o.connect(g);
      g.connect(c.destination);
      o.start(t + i * 0.09);
      o.stop(t + 0.8 + i * 0.09);
    });
  },
};
