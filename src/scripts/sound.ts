// Small synthesized sounds: no audio files to download. Nothing plays before a tap, and the choice to mute is kept.
let ctx: AudioContext | undefined, muted = false;
try { muted = localStorage.getItem('hsh-muted') === '1'; } catch { /* storage blocked: sound starts on */ }
export const isMuted = () => muted;
export function setMuted(on: boolean) { muted = on; try { localStorage.setItem('hsh-muted', on ? '1' : '0'); } catch { /* not kept */ } }
function note(freq: number, at: number, long: number, type: OscillatorType = 'triangle', loud = 0.12, slide = 1) {
  if (muted) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * slide, t + long);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + long + 0.02);
  } catch { /* no audio on this device */ }
}
export const sound = {
  tick: () => note(520, 0, 0.06, 'triangle', 0.07),
  pick: (step = 0) => note(660 * 2 ** ((step % 8) / 12), 0, 0.1, 'triangle', 0.09, 1.2),
  good: () => [523, 659, 784].forEach((f, i) => note(f, i * 0.07, 0.16)),
  bad: () => note(170, 0, 0.24, 'square', 0.06, 0.6),
  jump: () => note(300, 0, 0.2, 'sine', 0.1, 2),
  /** A rickshaw's bell: two quick rings. */
  bell: () => { for (const t of [0, 0.13]) { note(2093, t, 0.4, 'sine', 0.1); note(3136, t, 0.26, 'sine', 0.05); } },
  knock: (force = 1) => note(900 + force * 260, 0, 0.045, 'square', 0.015 + force * 0.05, 0.6),
  drop: () => note(240, 0, 0.18, 'sine', 0.16, 0.45),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * 0.1, 0.22)),
};
