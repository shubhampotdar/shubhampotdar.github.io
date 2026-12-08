// Life (v2, PLAN-v2.md section 4): the short answers the thread gives the reader. Each is a sideways displacement added
// on top of where scroll put the thread, and each dies away to exactly nothing, so the page is still again soon after
// the reader stops.

import { smoothstep } from './kit';

/** A damped spring, integrated in small steps so a long frame cannot make it unstable. */
export interface Spring {
  x: number;
  v: number;
}
export function spring(s: Spring, target: number, dt: number, w: number, z: number) {
  const n = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (w * w * (target - s.x) - 2 * z * w * s.v) * h;
    s.x += s.v * h;
  }
}

// ---- a plucked string ----------------------------------------------------------------------------------------------
// y(u, t) = sum over n = 1..5 of a_n sin(n pi u) cos(2 pi n f1 t) exp(-t / tau_n), with a_n from the triangle a pluck of
// height h at u0 starts as. It comes in over the first 60ms (so it is pushed, not teleported) and is faded out by
// PLUCK_END, so it ends exactly.
export const MODES = 5;
export const PLUCK_END = 1.5; // s
const TAU = [1, 2, 3, 4, 5].map((n) => 0.9 / n ** 0.7);

export interface Pluck {
  t0: number; // ms, on the engine's clock
  a: number[];
}

export function pluck(u0: number, h: number, t0: number): Pluck {
  const a: number[] = [];
  for (let n = 1; n <= MODES; n++) a.push((2 * h * Math.sin(n * Math.PI * u0)) / (n * n * Math.PI * Math.PI * u0 * (1 - u0)));
  return { t0, a };
}

/** Add a pluck's mode coefficients, t seconds after it was plucked, to `out`. */
export function pluckAt(p: Pluck, t: number, f1: number, out: Float64Array) {
  const env = smoothstep(t / 0.06) * (1 - smoothstep((t - 0.9) / (PLUCK_END - 0.9)));
  if (env <= 0) return;
  for (let n = 0; n < MODES; n++) out[n] += p.a[n] * Math.cos(2 * Math.PI * (n + 1) * f1 * t) * Math.exp(-t / TAU[n]) * env;
}

// ---- a free run of thread ------------------------------------------------------------------------------------------
/** The free vertical run of a connector: the stretch that bows when the page scrolls and can be plucked. */
export interface Run {
  i0: number; // its points in the connector, inclusive
  i1: number;
  y0: number;
  y1: number;
  su: Float64Array; // sin(pi u) and cos(pi u) at each of its points, u = 0..1 down the run
  cu: Float64Array;
  amp: number; // the most it may move sideways, px (0: it never moves)
  f1: number; // its fundamental, Hz: long runs swing slowly
  bow: Spring; // the sideways bow from scrolling
  plucks: Pluck[];
  ys: number[]; // its rest line as x(y), for hit tests
  xs: number[];
  last: number; // ms of its last pluck
}

/** Where the run's rest line is at height y. */
export function xAt(r: Run, y: number) {
  const { ys, xs } = r;
  if (y <= ys[0]) return xs[0];
  const n = ys.length - 1;
  if (y >= ys[n]) return xs[n];
  let lo = 0;
  let hi = n;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ys[mid] <= y) lo = mid;
    else hi = mid;
  }
  const k = (y - ys[lo]) / (ys[hi] - ys[lo] || 1);
  return xs[lo] + (xs[hi] - xs[lo]) * k;
}
