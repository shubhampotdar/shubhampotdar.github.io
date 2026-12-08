// Sound, off by default (PLAN-v2.md section 5). With the footer's toggle on, a pluck made with a click or a tap plays
// one soft plucked note. Never on hover, and never without the toggle: until the reader switches it on, nothing here
// runs and no AudioContext exists.
//
// The note is Karplus-Strong: one period of soft noise sent round a delay line exactly one period long, averaged with
// its neighbour on every pass, so it rings at that pitch and mellows as it dies, the way a plucked string does. Its
// pitch comes from the length of the run that was plucked (a longer string sounds lower), snapped to a pentatonic
// scale so any two plucks sound well together. It is played quietly, through a gentle low-pass, panned a little
// towards where the run is on the screen.

let ctx: AudioContext | null = null;
let input: AudioNode | null = null;
let on = false;
let notes = 0;
let last: { midi: number; gain: number; pan: number } | null = null;

const SCALE = [0, 2, 4, 7, 9]; // major pentatonic, from C
const LOW = 50; // D3
const HIGH = 76; // E5
const RING = 1.6; // s: the length of the note
const DIES = 1.5; // s: by when it has died away to -30 dB, whatever its pitch (so it never ends while still sounding)

export const soundOn = () => on;

/** For the test hooks: is it on, has an AudioContext ever been made, how many notes, the last one. */
export const soundState = () => ({ on, context: !!ctx, notes, last });

/** Switch sound on or off. Called from the toggle's click, so the browser lets the AudioContext start. */
export function setSound(v: boolean) {
  on = v;
  if (!v) {
    // a note still ringing is left to die away on its own (cutting it would click); then the context sleeps
    setTimeout(() => !on && ctx?.suspend(), RING * 1000 + 200);
    return;
  }
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) {
      on = false;
      return;
    }
    ctx = new AC();
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 3200;
    soft.Q.value = 0.4;
    const master = ctx.createGain();
    master.gain.value = 0.55;
    soft.connect(master).connect(ctx.destination);
    input = soft;
  }
  ctx.resume();
}

/** The note for a run this long, px: 600px is A3, and every halving of the length goes up an octave; on the scale. */
export function midiFor(len: number) {
  const m = Math.min(HIGH, Math.max(LOW, 57 + 12 * Math.log2(600 / Math.max(60, len))));
  let best = LOW;
  for (let k = LOW; k <= HIGH; k++) if (SCALE.includes(k % 12) && Math.abs(k - m) < Math.abs(best - m)) best = k;
  return best;
}

function string(c: AudioContext, midi: number) {
  const sr = c.sampleRate;
  const f = 440 * 2 ** ((midi - 69) / 12);
  // the two-point average delays by half a sample, so the loop is N + 0.5 samples long
  const N = Math.max(2, Math.round(sr / f - 0.5));
  const n = Math.floor(sr * RING);
  // loss per pass round the string: a low string makes fewer passes a second, so it loses more on each
  const damp = 10 ** (-1.5 / (f * DIES));
  const d = new Float32Array(n);
  // the excitation: one period of noise, smoothed (a fingertip, not a pick), with its average taken out
  let s = 0;
  let mean = 0;
  for (let i = 0; i < N; i++) {
    s = s * 0.55 + (Math.random() * 2 - 1) * 0.45;
    d[i] = s;
    mean += s / N;
  }
  for (let i = 0; i < N; i++) d[i] -= mean;
  for (let i = N; i < n; i++) d[i] = damp * 0.5 * (d[i - N] + (i > N ? d[i - N - 1] : 0));
  // normalise, and fade the last 60 ms so it never ends in a click
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i]));
  const fade = Math.floor(sr * 0.06);
  for (let i = 0; i < n; i++) d[i] = (d[i] / (peak || 1)) * Math.min(1, (n - i) / fade);
  const buf = c.createBuffer(1, n, sr);
  buf.copyToChannel(d, 0);
  return buf;
}

/**
 * Play the note for a pluck: `len` the run's length (px), `strength` 0..1 how hard, `x` where it is (viewport px).
 * Does nothing unless sound is on; the engine calls it only for plucks made with a click or a tap.
 */
export function pluckNote(len: number, strength: number, x: number) {
  if (!on || !ctx || !input || ctx.state === 'closed') return;
  const midi = midiFor(len);
  const src = ctx.createBufferSource();
  src.buffer = string(ctx, midi);
  const gain = 0.1 + 0.16 * Math.min(1, Math.max(0, strength));
  const g = ctx.createGain();
  const t = ctx.currentTime;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.004);
  const pan = Math.max(-1, Math.min(1, (x / innerWidth) * 2 - 1)) * 0.4;
  let to: AudioNode = input;
  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(input);
    to = p;
  }
  src.connect(g).connect(to);
  src.start(t);
  notes++;
  last = { midi, gain: +gain.toFixed(3), pan: +pan.toFixed(2) };
}
