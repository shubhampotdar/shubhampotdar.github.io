// The closer's last drawing. The thread comes in from the right as an underline, hooks up into the S, signs
// "Shubham" in one joined stroke, and the m's exit stroke loops once and folds into a paper plane, where the thread
// ends. Clicking "Email me" (or hovering the drawing) sends the plane: it darts along its heading, pulling the loop
// nearly taut, and springs back. The name never moves.
//
// The script is hand-built rather than traced from a font: pen points per letter, in the order a hand writes them,
// joined by a centripetal Catmull-Rom spline (it passes through every point without overshooting where the points
// bunch up). A point marked '|' is a corner, where the pen reverses (the foot of an h stem, the tops of u and m).
// Units: x-height = 1, y up from the baseline.

import { join, rounded, smoothstep as ss, type Pt } from './kit';

export type Pen = [number, number] | [number, number, '|'];

// letter by letter, in writing order
const S: Pen[] = [
  [0.0, 0.25], [0.7, 1.3], [1.55, 2.45], [1.95, 2.78], [1.75, 2.9], [1.38, 2.5], [1.35, 1.95], [1.7, 1.35],
  [1.82, 0.7], [1.45, 0.08], [0.85, -0.02], [0.45, 0.22], [0.62, 0.42], [1.3, 0.32], [2.0, 0.25],
];
const H1: Pen[] = [
  [2.55, 0.9], [3.0, 1.95], [3.15, 2.55], [2.95, 2.72], [2.72, 2.35], [2.55, 1.4], [2.42, 0.5], [2.38, 0.0, '|'],
  [2.52, 0.55], [2.85, 0.95], [3.2, 0.9], [3.32, 0.5], [3.4, 0.12], [3.65, 0.02], [3.95, 0.3],
];
const U: Pen[] = [[4.18, 0.95, '|'], [4.12, 0.35], [4.35, 0.02], [4.72, 0.22], [4.98, 0.95, '|'], [4.95, 0.35], [5.12, 0.02], [5.45, 0.25]];
const B: Pen[] = [
  [5.95, 1.6], [6.2, 2.45], [6.05, 2.72], [5.82, 2.3], [5.72, 1.3], [5.68, 0.45], [5.82, 0.02], [6.2, 0.05],
  [6.48, 0.45], [6.42, 0.92], [6.2, 0.85], [6.32, 0.72], [6.75, 0.78],
];
const H2: Pen[] = [
  [7.2, 1.7], [7.45, 2.5], [7.28, 2.72], [7.05, 2.35], [6.92, 1.4], [6.82, 0.5], [6.78, 0.0, '|'], [6.92, 0.55],
  [7.25, 0.95], [7.6, 0.9], [7.72, 0.5], [7.8, 0.12], [8.05, 0.02], [8.4, 0.35],
];
const A: Pen[] = [[8.95, 0.92], [8.6, 1.0], [8.3, 0.7], [8.3, 0.22], [8.55, 0.0], [8.88, 0.25], [9.02, 0.98, '|'], [8.98, 0.35], [9.15, 0.02], [9.5, 0.3]];
const M: Pen[] = [
  [9.78, 0.95, '|'], [9.72, 0.0, '|'], [9.85, 0.6], [10.15, 0.98], [10.48, 0.7], [10.5, 0.0, '|'], [10.62, 0.6],
  [10.95, 0.98], [11.28, 0.7], [11.3, 0.2], [11.5, 0.0], [11.9, 0.2], [12.4, 0.65],
];

// the frame the drawing is laid out in, px (the slot keeps this aspect; see .station--plane)
export const SIGN_W = 320;
export const SIGN_H = 100;
const XH = 14.5; // x-height, px
const BASE = 66; // baseline, px from the top
const X0 = 30; // left end of the word
const SLANT = Math.tan((15 * Math.PI) / 180);
const CLIMB = 0.012; // the baseline rises this much per unit of x, as it does in a quick signature

const toPx = (p: Pen): Pen => {
  const x = X0 + (p[0] + p[1] * SLANT) * XH;
  const y = BASE - (p[1] + CLIMB * p[0]) * XH;
  return p[2] ? [x, y, '|'] : [x, y];
};

// the underline, px: in from the right edge (level, so the thread arrives smoothly), a long shallow sweep under the
// word, then a hook up into the S's lead-in
const UNDER: Pen[] = [[SIGN_W, 80.5], [SIGN_W - 18, 80.6], [220, 82], [130, 83.4], [70, 83.3], [38, 82.6], [20, 78], [19, 70.5]];
const WORD: Pen[] = [...UNDER, ...[...S, ...H1, ...U, ...B, ...H2, ...A, ...M].map(toPx)];

/**
 * Centripetal Catmull-Rom through the points (px), split into separate runs at corners. The first `skip` spans are
 * not drawn: they are there only to bend the next one, so a later stretch of a stroke comes out exactly as it does
 * in the whole.
 */
export function spline(pts: Pen[], skip = 0): Pt[] {
  const out: Pt[] = [];
  const runs: Pt[][] = [];
  let cur: Pt[] = [];
  for (const p of pts) {
    cur.push([p[0], p[1]]);
    if (p[2] === '|') {
      runs.push(cur);
      cur = [[p[0], p[1]]];
    }
  }
  runs.push(cur);
  const knot = (a: Pt, b: Pt) => Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1e-6;
  const L = (a: Pt, b: Pt, ta: number, tb: number, u: number): Pt => [
    ((tb - u) * a[0] + (u - ta) * b[0]) / (tb - ta),
    ((tb - u) * a[1] + (u - ta) * b[1]) / (tb - ta),
  ];
  for (const s of runs) {
    if (s.length < 2) continue;
    const n = s.length;
    const P: Pt[] = [[2 * s[0][0] - s[1][0], 2 * s[0][1] - s[1][1]], ...s, [2 * s[n - 1][0] - s[n - 2][0], 2 * s[n - 1][1] - s[n - 2][1]]];
    for (let i = s === runs[0] ? 1 + skip : 1; i < P.length - 2; i++) {
      const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      const t1 = knot(p0, p1);
      const t2 = t1 + knot(p1, p2);
      const t3 = t2 + knot(p2, p3);
      const steps = Math.max(3, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 1.5));
      for (let k = out.length ? 1 : 0; k <= steps; k++) {
        const u = t1 + ((t2 - t1) * k) / steps;
        const a1 = L(p0, p1, 0, t1, u);
        const a2 = L(p1, p2, t1, t2, u);
        const a3 = L(p2, p3, t2, t3, u);
        out.push(L(L(a1, a2, 0, t2, u), L(a2, a3, t1, t3, u), t1, t2, u));
      }
    }
  }
  return out;
}

// the m's exit stroke climbs into one round loop-the-loop, well clear of the word so it cannot be read as a letter,
// and runs level into the plane's fold. px; drawn the way a plane loops: up, over backwards, down, and on
const LOOP: Pen[] = [
  [226, 46.5], [240, 38.5], [247.5, 31.5], [248.5, 26], [245.4, 18.6], [238, 15.5], [230.6, 18.6], [227.5, 26],
  [230.6, 33.4], [238, 36.5], [250, 38.2], [264, 38.8],
];

// the paper plane, in its own frame (nose along +x, wing above, keel below), scaled and turned onto its heading
const HEADING = (-24 * Math.PI) / 180;
const PLANE = 40; // px per plane unit
const ORIGIN: Pt = [286, 34];
const DART = 15; // px the plane darts forward when sent

/** out to 1 by `at`, then settles back to 0 like a spring; exactly 0 at t = 0 and t = 1 */
const kick = (t: number, at: number) => {
  if (!(t > 0 && t < 1)) return 0;
  if (t < at) return ss(t / at);
  const x = (t - at) / (1 - at);
  return (1 - x) * (1 - x) * (1 + 2 * x) * Math.cos(1.2 * Math.PI * x);
};

/** The part that moves when the plane is sent, px: the loop's pen points pulled toward the fold, then the plane. */
function flight(t: number) {
  const dart = kick(t, 0.3);
  const c = Math.cos(HEADING);
  const s = Math.sin(HEADING);
  const o: Pt = [ORIGIN[0] + c * DART * dart, ORIGIN[1] + s * DART * dart];
  const P = ([x, y]: Pt): Pt => [o[0] + (x * c - y * s) * PLANE, o[1] + (x * s + y * c) * PLANE];
  const nose = P([0.62, 0]);
  const wing = P([-0.45, -0.42]);
  const fold = P([-0.2, 0.04]);
  const keel = P([-0.3, 0.4]);
  // the loop, pulled toward a straight line from the m's exit to the fold as the plane darts away
  const slack = 1 - 0.75 * dart;
  const from = toPx(M[M.length - 1]);
  const pulled = LOOP.map(([x, y], i): Pen => {
    const f = (i + 1) / (LOOP.length + 1);
    const lx = from[0] + (fold[0] - from[0]) * f;
    const ly = from[1] + (fold[1] - from[1]) * f;
    return [lx + (x - lx) * slack, ly + (y - ly) * slack];
  });
  return { loop: [...pulled, fold], plane: rounded([fold, wing, nose, keel, fold, nose], 1.2, 1.5) };
}

const unit = (pts: Pt[]) => pts.map(([x, y]) => [x / SIGN_W, y / SIGN_H] as Pt);

export function signature(t = 0): Pt[] {
  const { loop, plane } = flight(t);
  return unit(join(spline([...WORD, ...loop]), plane));
}

/**
 * Only what moves when the plane is sent: from the m's last pen point but one to the nose. It lies exactly on
 * signature(t), so the name can stay drawn as it is while this part is redrawn.
 */
export function signatureTail(t = 0): Pt[] {
  const { loop, plane } = flight(t);
  return unit(join(spline([...M.slice(-3).map(toPx), ...loop], 1), plane));
}

// ---- v3: the flight (PLAN-v3.md section 6). The plane leaves the signature and flies on as the thread's moving end.
export const HEADING_DEG = -24;
const PLANE_PTS: Pt[] = [[-0.2, 0.04], [-0.45, -0.42], [0.62, 0], [-0.3, 0.4], [-0.2, 0.04], [0.62, 0]]; // fold, wing, nose, keel, fold, nose

/** Where the parked plane's fold is, in the slot's unit box: the thread reaches the plane here. */
export function foldUnit(): Pt {
  const c = Math.cos(HEADING);
  const s = Math.sin(HEADING);
  const [x, y] = PLANE_PTS[0];
  return [(ORIGIN[0] + (x * c - y * s) * PLANE) / SIGN_W, (ORIGIN[1] + (x * s + y * c) * PLANE) / SIGN_H];
}

/** The plane in the rider's own frame: fold at the origin, unturned (heading 0), px at the slot's 320px width. */
export function riderPts(): Pt[] {
  const [fx, fy] = PLANE_PTS[0];
  return rounded(PLANE_PTS.map(([x, y]) => [(x - fx) * PLANE, (y - fy) * PLANE] as Pt), 1.2, 1.5);
}
