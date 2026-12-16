// The drawings (v3: sixteen). Each is one continuous polyline in a unit box: it enters at top centre (0.5, 0) and leaves at
// bottom centre (0.5, 1), except the paper plane, which enters from the right and is where the thread ends.
//
// One-line art has to double back on itself now and then: a closed shape that the thread enters at the top and leaves
// at the bottom cannot be drawn in one stroke without crossing through it or retracing an edge. These drawings retrace
// edges rather than cut through shapes. The hand-drawn warp is applied as a field over the plane (see kit.warp), so a
// retraced edge lands exactly on itself and reads as one line.
//
// v2: each drawing also answers the reader once (a hover, a tap). Its function takes the reaction's progress t, 0 to 1;
// t = 0 (and t = 1) is the drawing at rest, exactly. In between it is the same single line in a different pose, and
// every motion is shaped to end in exactly the pose it started from.

import { arc, cubic, join, line, rounded, smoothstep as ss, type Pt } from './kit';
import { signature, signatureTail } from './signature';

export interface Drawing {
  /**
   * the polyline, unit coordinates; x spans the slot width, y the slot height. t: the reaction, 0..1 (0 = at rest).
   * shape (v3): the slot's size in px, for the drawings whose slot is not square (the flow beads, the loose end)
   */
  pts: (t?: number, shape?: Shape) => Pt[];
  /** how long its reaction lasts, ms */
  ms: number;
  /** where the thread comes in */
  enter: 'top' | 'right';
  /** the thread ends here (no exit) */
  final?: boolean;
  /** how much of the hand-drawn warp it takes (1 = all); the signature takes less, as ink at writing size does */
  wobble?: number;
  /** how far through the drawing its wash starts to come in (default 0.55); the signature's waits for the plane */
  washFrom?: number;
  /**
   * When only the end of a drawing moves as it answers: that end, from a point on the still part to the last point,
   * lying exactly on pts(t). The engine then keeps the rest as it is drawn and redraws only this, each frame.
   */
  moves?: (t: number) => Pt[];
}

export interface Shape {
  w: number;
  h: number;
}

const cx = 0.5;
const path = (way: Pt[], r = 0.03) => rounded(way, r);

// ---- reaction shapes: every one of them is exactly 0 at t = 0 and t = 1 ------------------------------------------
const live = (t: number) => t > 0 && t < 1;
/** a spring settling from 1 to 0 over x = 0..1: leaves gently, swings through once (about 19%), lands gently */
const settle = (x: number) => (x <= 0 ? 1 : x >= 1 ? 0 : (1 - x) * (1 - x) * (1 + 2 * x) * Math.cos(1.2 * Math.PI * x));
/** out to 1 by `at`, then settles back to 0 like a spring */
const kick = (t: number, at: number) => (!live(t) ? 0 : t < at ? ss(t / at) : settle((t - at) / (1 - at)));
const bump = (t: number) => (!live(t) ? 0 : Math.sin(Math.PI * t));
/** a jump: up and down again over x = 0..1, like something thrown */
const hop = (x: number) => (!live(x) ? 0 : 4 * x * (1 - x));
const smoother = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10));

type Move = (p: Pt) => Pt;
/** a rigid move: turn by `th` about `c`, then shift by (dx, dy) */
const rigid =
  (dx: number, dy: number, th: number, c: Pt): Move =>
  ([x, y]) => {
    const u = x - c[0];
    const v = y - c[1];
    const k = Math.cos(th);
    const s = Math.sin(th);
    return [c[0] + u * k - v * s + dx, c[1] + u * s + v * k + dy];
  };
/** apply a move to a stretch of thread: all of it, or blending in from a fixed start ('in') or out to a fixed end ('out') */
const moved = (part: Pt[], m: Move, how: 'all' | 'in' | 'out' = 'all'): Pt[] => {
  const n = Math.max(1, part.length - 1);
  return part.map((p, i) => {
    const q = m(p);
    const w = how === 'all' ? 1 : how === 'in' ? i / n : 1 - i / n;
    return [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w];
  });
};

// ---------------------------------------------------------------------------------------------------------------
// Toku: a stablecoin. The thread comes down through the top of the coin, runs once round the outer rim and once round
// the inner rim (stepping between them along the line of the $'s bar), drops into the top of the S, draws it, and
// leaves straight down as the lower end of the bar, out through the bottom of the coin.
function coin(t = 0): Pt[] {
  const cy = 0.46;
  const r = 0.255;
  const R = 0.335;
  const h = 0.3; // height of the S
  const b = h / 4; // bowl radius
  const top = cy - h / 2;
  const U = top + b; // upper bowl centre
  const L = top + 3 * b; // lower bowl centre
  const wide = (p: Pt[]) => p.map(([x, y]) => [cx + (x - cx) * 1.18, y] as Pt);
  // the S from its top: a short terminal out to the right and back, over the top and down the left, through the
  // middle, round the lower bowl and out to the lower tail
  const terminal = wide(arc(cx, U, b, b, -90, -32, 1, 0));
  const upper = wide(arc(cx, U, b, b, -90, -270, 1, 0));
  const lower = wide(arc(cx, L, b, b, -90, 150, 1, 0));
  const tail = lower[lower.length - 1];
  const barBottom: Pt = [cx, top + h + 0.05];
  const pts = join(
    line([cx, 0], [cx, cy - R]),
    arc(cx, cy, R, R, -90, 270),
    line([cx, cy - R], [cx, cy - r]),
    arc(cx, cy, r, r, -90, 270, 1, 0.01),
    line([cx, cy - r], [cx, top]),
    terminal,
    terminal.slice().reverse(),
    upper,
    lower,
    cubic(tail, [tail[0] - 0.035, tail[1] + 0.03], [cx, barBottom[1] - 0.04], barBottom, 14),
    line(barBottom, [cx, 1]),
  );
  if (!live(t)) return pts;
  // the reaction: it flips once. Half a turn (and a little past, back), seen as its width; it shows the same face again
  const turn = Math.PI * (1 - settle(t));
  const w = 0.05 + 0.95 * Math.abs(Math.cos(turn));
  return pts.map(([x, y]) => [cx + (x - cx) * w, y]);
}

// ---------------------------------------------------------------------------------------------------------------
// Firstwork: a woven table, for the grid that stays smooth past a million rows. Serpentine rows (the first two close
// together as a header), then serpentine columns; the turns tuck just outside the frame like stitches.
function table(t = 0): Pt[] {
  const x0 = 0.16;
  const x1 = 0.84;
  const ys = [0.2, 0.3, 0.44, 0.58, 0.72, 0.86];
  const cols = 4;
  const turn = 0.035;
  const pts: Pt[] = [...cubic([cx, 0], [cx, 0.1], [x0 - 0.1, ys[0]], [x0, ys[0]], 24)];
  ys.forEach((y, r) => {
    const ltr = r % 2 === 0;
    if (r) {
      const xe = ltr ? x0 : x1;
      const out = ltr ? -turn : turn;
      pts.push(...cubic([xe, ys[r - 1]], [xe + out * 1.4, ys[r - 1]], [xe + out * 1.4, y], [xe, y], 10));
    }
    pts.push(...line(ltr ? [x0, y] : [x1, y], ltr ? [x1, y] : [x0, y]));
  });
  const y0 = ys[0];
  const y1 = ys[ys.length - 1];
  for (let c = 0; c < cols; c++) {
    const x = x0 + ((x1 - x0) * c) / (cols - 1);
    const up = c % 2 === 0;
    if (c) {
      const xPrev = x0 + ((x1 - x0) * (c - 1)) / (cols - 1);
      const ye = up ? y1 : y0;
      const out = up ? turn : -turn;
      pts.push(...cubic([xPrev, ye], [xPrev, ye + out * 1.4], [x, ye + out * 1.4], [x, ye], 10));
    }
    pts.push(...line(up ? [x, y1] : [x, y0], up ? [x, y0] : [x, y1]));
  }
  pts.push(...cubic([x1, y1], [x1, y1 + 0.09], [cx, 0.9], [cx, 1], 20));
  if (!live(t)) return pts;
  // the reaction: a ripple runs down the rows once, as if the grid had been scrolled
  const c = 0.05 + 0.95 * t; // where the ripple is
  const env = ss(t / 0.12) * ss((1 - t) / 0.12);
  return pts.map(([x, y]) => {
    const d = y - c;
    const keep = ss((y - 0.1) / 0.06) * ss((0.97 - y) / 0.05); // the thread's way in and out stays put
    return [x, y + 0.024 * env * keep * Math.sin((2 * Math.PI * d) / 0.3) * Math.exp(-((d / 0.13) ** 2))];
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Rippling (device management): a laptop. The thread lands on the lid, draws it, comes down the screen as a download
// arrow (something being pushed to the device), draws the deck, and leaves as the charging cable.
function laptop(t = 0): Pt[] {
  const top = 0.17;
  const hinge = 0.6;
  const L = 0.2;
  const R = 0.8;
  const front = 0.715;
  const tip: Pt = [cx, 0.475];
  const barb = 0.075;
  const BR: Pt = [R, hinge];
  const FR: Pt = [0.91, front];
  const pts = join(
    line([cx, 0], [cx, top]),
    path([
      [cx, top],
      [R, top],
      [R, hinge],
      [L, hinge],
      [L, top],
      [cx, top],
    ]),
    path(
      [
        [cx, top],
        tip,
        [cx - barb, tip[1] - barb],
        tip,
        [cx + barb, tip[1] - barb],
        tip,
        [cx, hinge],
        [L, hinge],
        [0.09, front],
        FR,
        BR,
        FR,
      ],
      0.012,
    ),
    // the deck's right edge is drawn up and back down, so the cable leaves the front corner already on its way
    cubic(FR, [FR[0] + 0.07, FR[1] + 0.07], [0.98, 0.88], [0.78, 0.89], 24),
    cubic([0.78, 0.89], [0.62, 0.91], [cx, 0.9], [cx, 1], 18),
  );
  if (!live(t)) return pts;
  // the reaction: the lid nods shut a little (seen from the front, it gets shorter about the hinge) and opens again
  const c = 1 - 0.2 * kick(t, 0.38);
  const newTop = hinge - (hinge - top) * c;
  return pts.map(([x, y]) => [x, y < top ? (y * newTop) / top : y <= hinge ? hinge - (hinge - y) * c : y]);
}

// ---------------------------------------------------------------------------------------------------------------
// Rippling SWE 2 (Activation Lock): a padlock. The thread arrives as the shackle, runs round the body, climbs back
// over the shackle and drops through the keyhole on its way out.
function padlock(t = 0): Pt[] {
  const apex = 0.1;
  const sl = 0.34;
  const sr = 0.66;
  const shR = (sr - sl) / 2;
  const legTop = apex + shR;
  const bt = 0.45;
  const bb = 0.87;
  const bl = 0.2;
  const br = 0.8;
  const kc = 0.62; // keyhole centre
  const kr = 0.048;
  const pts = join(
    line([cx, 0], [cx, apex]),
    arc(cx, legTop, shR, shR, 270, 360, 1, 0),
    path(
      [
        [sr, legTop],
        [sr, bt],
        [br, bt],
        [br, bb],
        [bl, bb],
        [bl, bt],
        [sr, bt],
        [sl, bt],
        [sl, legTop],
      ],
      0.05,
    ),
    arc(cx, legTop, shR, shR, 180, 270, 1, 0),
    line([cx, apex], [cx, kc - kr]),
    arc(cx, kc, kr, kr, -90, 270, 1, 0),
    line([cx, kc - kr], [cx, 0.745]),
    line([cx, 0.745], [cx, 1]),
  );
  if (!live(t)) return pts;
  // the reaction: the shackle pops open (its legs come up out of the body), then clicks shut with a tiny bounce
  const lift = 0.075 * (ss(t / 0.2) - ss((t - 0.5) / 0.1)) + 0.012 * bump((t - 0.6) / 0.2);
  const full = legTop + 0.03;
  return pts.map(([x, y]) => [x, y - (y < apex ? (lift * y) / apex : y <= full ? lift : y < bt ? (lift * (bt - y)) / (bt - full) : 0)]);
}

// ---------------------------------------------------------------------------------------------------------------
// Rippling SWE (globalization): a globe. The thread is the central meridian; the rim, a second meridian, a latitude
// and the equator hang off it as loops.
function globe(t = 0): Pt[] {
  const cy = 0.48;
  const R = 0.36;
  // the reaction: it turns half a turn. Its two meridians (the halves of the ellipse, at 25 degrees either side of the
  // front) sweep across with it; half a turn on, the picture is the same again.
  const turn = Math.PI * smoother(t);
  const L0 = Math.asin(0.42);
  const right = live(t) ? Math.sin(L0 + turn) : 0.42;
  const left = live(t) ? Math.sin(L0 - turn) : 0.42;
  const N: Pt = [cx, cy - R];
  const S: Pt = [cx, cy + R];
  const lat = cy - 0.19;
  const latR = Math.sqrt(R * R - (lat - cy) ** 2);
  const mer = (a0: number, a1: number, w: number) => arc(cx, cy, R, R, a0, a1, 1, 0).map(([x, y]) => [cx + (x - cx) * w, y] as Pt);
  return join(
    line([cx, 0], N),
    arc(cx, cy, R, R, -90, 270, 1, 0.008),
    mer(-90, 90, right),
    mer(90, 270, left),
    line(N, [cx, lat + 0.035]),
    arc(cx, lat, latR, latR, 90, 450, 0.13, 0),
    line([cx, lat + 0.035], [cx, cy + 0.05]),
    arc(cx, cy, R, R, 90, 450, 0.14, 0),
    line([cx, cy + 0.05], S),
    line(S, [cx, 1]),
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Rippling SWE (UI), Hackweek twice: a trophy. Rim, handles and cup, the stem, a plinth.
function trophy(t = 0): Pt[] {
  const rim = 0.14;
  const cl = 0.25;
  const cr = 0.75;
  const cb = 0.55; // cup bottom
  const stemBot = 0.71;
  const right = cubic([cr, rim], [cr, 0.42], [0.63, cb], [cx, cb], 30); // rim corner down to the bottom centre
  const left = right.map(([x, y]) => [1 - x, y] as Pt); // mirrored
  const k = right.findIndex(([, y]) => y > 0.34);
  const handleR = cubic([cr, rim + 0.005], [cr + 0.2, rim - 0.01], [cr + 0.17, 0.36], right[k], 24); // corner -> side
  const handleL = handleR.map(([x, y]) => [1 - x, y] as Pt);
  const rev = (p: Pt[]) => p.slice().reverse();
  const pb = 0.84; // plinth bottom
  // the reaction: it lifts and tilts, a small victory wobble. The thread in and out bends to follow.
  const m = rigid(0, -0.06 * kick(t, 0.32), live(t) ? 0.1 * Math.sin(3 * Math.PI * t) * (1 - t) ** 1.5 : 0, [cx, 0.5]);
  const body = join(
    line([cx, rim], [cl, rim]),
    handleL, // corner out and round into the cup's left side
    rev(left.slice(0, k + 1)), // back up the side to the corner
    left, // down the whole left side to the bottom
    rev(right), // up the right side to the corner
    handleR,
    rev(right.slice(0, k + 1)),
    line([cr, rim], [cx, rim]),
    // retrace the right half of the rim and the right side to come down to the stem
    line([cx, rim], [cr, rim]),
    right,
    line([cx, cb], [cx, stemBot]),
    path(
      [
        [cx, stemBot],
        [0.34, stemBot],
        [0.31, pb],
        [0.69, pb],
        [0.66, stemBot],
        [cx, stemBot],
        [0.66, stemBot],
        [0.69, pb],
        [cx, pb],
      ],
      0.02,
    ),
  );
  if (!live(t)) return join(line([cx, 0], [cx, rim]), body, line([cx, pb], [cx, 1]));
  return join(moved(line([cx, 0], [cx, rim]), m, 'in'), moved(body, m), moved(line([cx, pb], [cx, 1]), m, 'out'));
}

// ---------------------------------------------------------------------------------------------------------------
// Rippling intern (the component library): building blocks, one stacked on two.
function blocks(t = 0): Pt[] {
  const t0 = 0.17; // top of the top block
  const mid = 0.5; // where the top block sits on the bottom two
  const b1 = 0.83; // bottom
  const tl = 0.335;
  const tr = 0.665;
  const l = 0.17;
  const r = 0.83;
  const pts = join(
    line([cx, 0], [cx, t0]),
    path(
      [
        [cx, t0],
        [tr, t0],
        [tr, mid],
        [r, mid],
        [r, b1],
        [l, b1],
        [l, mid],
        [tl, mid],
        [tl, t0],
        [cx, t0],
        [tl, t0],
        [tl, mid],
        [tr, mid],
        [cx, mid],
        [cx, b1],
      ],
      0.022,
    ),
    line([cx, b1], [cx, 1]),
  );
  if (!live(t)) return pts;
  // the reaction: the top block crouches, hops and lands (with a small squash), on the thread that runs through it
  const up = 0.075 * hop((t - 0.12) / 0.5);
  const sq = 1 - 0.12 * bump(t / 0.12) - 0.1 * bump((t - 0.62) / 0.16);
  const top = mid - (mid - t0) * sq - up;
  const wx = (x: number) => ss((x - (tl - 0.03)) / 0.03) * ss((tr + 0.03 - x) / 0.03);
  return pts.map(([x, y]) => {
    if (y < t0) return [x, (y * top) / t0];
    if (y > mid + 1e-6) return [x, y];
    return [x, y + wx(x) * (mid - (mid - y) * sq - up - y)];
  });
}

// ---------------------------------------------------------------------------------------------------------------
// NEC (Java): a coffee cup. The thread arrives as the steam, then draws the cup, the handle and the saucer.
function cup(t = 0): Pt[] {
  const rimY = 0.4;
  const cl = 0.25;
  const cr = 0.71;
  const ccx = (cl + cr) / 2;
  const bottom = 0.76;
  // the reaction: the steam rises taller and wavier (its waves travel up), then settles
  const e = bump(t) ** 1.5;
  const amp = 0.055 * (1 + 0.9 * e);
  const waves = 2.4 + 0.5 * e;
  const rise = live(t) ? 4 * Math.PI * smoother(t) : 0;
  const steam: Pt[] = [];
  for (let i = 0; i <= 48; i++) {
    const s = i / 48;
    steam.push([cx + (ccx - cx) * s + amp * Math.sin(s * Math.PI * waves + rise) * (1 - s * 0.5), 0.04 + s * (rimY - 0.06)]);
  }
  const right = cubic([cr, rimY], [cr, 0.62], [ccx + 0.14, bottom], [ccx, bottom], 28);
  const left = cubic([ccx, bottom], [ccx - 0.14, bottom], [cl, 0.62], [cl, rimY], 28);
  const k0 = right.findIndex(([, y]) => y > 0.45);
  const k1 = right.findIndex(([, y]) => y > 0.63);
  const handle = cubic(right[k0], [cr + 0.17, 0.43], [cr + 0.16, 0.66], right[k1], 24);
  const saucerY = bottom + 0.035;
  return join(
    line([cx, 0], steam[0]),
    steam,
    line(steam[steam.length - 1], [ccx, rimY]),
    line([ccx, rimY], [cr, rimY]),
    right.slice(0, k0 + 1),
    handle,
    right.slice(k1),
    left,
    line([cl, rimY], [cr, rimY]),
    right,
    // the cup stands on the saucer: join it at the back, go once round, and leave from the front
    line([ccx, bottom], [ccx, saucerY - 0.37 * 0.135]),
    arc(ccx, saucerY, 0.37, 0.37, 270, 810, 0.135, 0),
    cubic([ccx, saucerY + 0.05], [ccx, saucerY + 0.12], [cx, 0.9], [cx, 1], 16),
  );
}

// ---------------------------------------------------------------------------------------------------------------
// FusionEra (teaching): a graduation cap. Board, cap, and the thread leaves as the tassel.
function cap(t = 0): Pt[] {
  const N: Pt = [cx, 0.15];
  const E: Pt = [0.95, 0.35];
  const S: Pt = [cx, 0.55];
  const W: Pt = [0.05, 0.35];
  const C: Pt = [cx, 0.35];
  const at = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const SL = at(W, S, 0.45);
  const SR = at(S, E, 0.55);
  const skull = join(
    cubic(SR, [SR[0], 0.6], [SR[0], 0.69], [cx, 0.7], 18),
    cubic([cx, 0.7], [SL[0], 0.69], [SL[0], 0.6], SL, 18),
  );
  const hang: Pt = [0.88, 0.66];
  const parts = [
    line([cx, 0], N),
    join(path([N, W, SL, S, SR], 0.015), skull, path([SL, S, SR, E, N, C, E], 0.015)),
    // the tassel: a cord and a small fringe
    join(cubic(E, [0.91, 0.42], [0.89, 0.55], hang, 14), path([hang, [0.86, 0.76], [0.9, 0.76], hang, [0.88, 0.76]], 0.004)),
    cubic([0.88, 0.76], [0.88, 0.9], [cx, 0.86], [cx, 1], 24),
  ];
  if (!live(t)) return join(...parts);
  // the reaction: tossed. It jumps and tips in the air, lands with a little rock, and the tassel swings behind it.
  const air = (t - 0.04) / 0.56;
  const tip = -0.2 * bump(air) + 0.035 * bump((t - 0.6) / 0.25);
  const body = rigid(0, -0.1 * hop(air), tip, C);
  const swing = t > 0.1 ? 0.5 * Math.sin(2.5 * Math.PI * (t - 0.1)) * ss((t - 0.1) / 0.12) * (1 - ss((t - 0.1) / 0.9)) : 0;
  const pin = body(E);
  const tassel: Move = (p) => rigid(0, 0, swing, pin)(body(p));
  return join(moved(parts[0], body, 'in'), moved(parts[1], body), moved(parts[2], tassel), moved(parts[3], tassel, 'out'));
}

// ---------------------------------------------------------------------------------------------------------------
// v3, the footer: the end of the thread. In at the top, a short lazy curl, and the same small knot the loose end has
// under the portrait. Drawn in px of its slot (it is taller than wide) so the knot is round.
function end(t = 0, shape: Shape = { w: 44, h: 64 }): Pt[] {
  const { w, h } = shape;
  const x0 = w / 2;
  const kc: Pt = [x0 + w * 0.08, h * 0.66];
  const b = Math.max(3.2, Math.min(4.5, w / 10));
  const a = b * 0.26;
  const kh = a * Math.PI;
  const knot: Pt[] = [];
  for (let i = 0; i <= 28; i++) {
    const u = -Math.PI + (2 * Math.PI * i) / 28;
    // a prolate trochoid along +y, bulging to the right: the line crosses itself once
    knot.push([kc[0] + b * (1 + Math.cos(u)), kc[1] + a * u - b * Math.sin(u)]);
  }
  const px = join(
    cubic([x0, 0], [x0, h * 0.22], [x0 + w * 0.2, h * 0.3], [x0 + w * 0.08, kc[1] - kh], 30),
    knot,
    cubic([kc[0], kc[1] + kh], [kc[0], kc[1] + kh + h * 0.08], [x0 - w * 0.02, h * 0.86], [x0 - w * 0.04, h * 0.92], 14),
  );
  // the reaction: it swings once, like the loose end at the top, about where the thread comes in
  const th = live(t) ? 0.32 * Math.sin(3 * Math.PI * t) * (1 - t) ** 2 : 0;
  const m = rigid(0, 0, th, [x0, 0]);
  return px.map((p) => {
    const q = th ? m(p) : p;
    return [q[0] / w, q[1] / h] as Pt;
  });
}

// ---------------------------------------------------------------------------------------------------------------
// v3, Countersign: a document with its top-right corner folded, three lines of text, and at its foot a scribbled
// signature beside a tick: the thread signs a second time. In along the top edge to the fold, round the folded flap,
// once round the sheet, back along the flap's foot, then the text as one serpentine, the signature, the tick, and out
// along the bottom edge.
function doc(t = 0): Pt[] {
  const L = 0.24;
  const R = 0.76;
  const T = 0.1;
  const B = 0.86;
  const f = 0.13; // the fold
  const F: Pt = [R - f, T]; // where the fold cuts the top edge
  const G: Pt = [R, T + f]; // where it cuts the right edge
  const K: Pt = [R - f, T + f]; // the folded corner
  const tl = 0.33; // where text starts
  const rows = [0.35, 0.425, 0.5];
  const hr = (rows[1] - rows[0]) / 2; // a turn at the end of a line: half a circle
  const text = join(
    cubic(K, [K[0], K[1] + 0.05], [0.68, rows[0] - 0.02], [0.66, rows[0]], 14),
    line([0.66, rows[0]], [tl, rows[0]]),
    arc(tl, rows[0] + hr, hr, hr, 270, 90, 0.9, 0).map(([x, y]) => [tl - (tl - x) * 0.55, y] as Pt),
    line([tl, rows[1]], [0.67, rows[1]]),
    arc(0.67, rows[1] + hr, hr, hr, -90, 90, 0.9, 0).map(([x, y]) => [0.67 + (x - 0.67) * 0.55, y] as Pt),
    line([0.67, rows[2]], [tl, rows[2]]),
  );
  // the signature: a quick run of loops (a prolate trochoid), a little tilted, like a pen in a hurry
  const s0: Pt = [0.32, 0.64];
  const sig: Pt[] = [];
  for (let i = 0; i <= 60; i++) {
    const u = (i / 60) * 3.2 * 2 * Math.PI;
    const x = s0[0] + 0.011 * u - 0.026 * Math.sin(u);
    const y = s0[1] + 0.036 * (1 - Math.cos(u)) * (1 - (0.3 * i) / 60) - 0.03 * (i / 60);
    sig.push([x, y]);
  }
  const lead = cubic([tl, rows[2]], [tl - 0.04, rows[2] + 0.02], [s0[0] - 0.03, s0[1] - 0.05], sig[0], 14);
  const sEnd = sig[sig.length - 1];
  // the tick: a short stroke down, a long one up
  const V: Pt = [0.63, 0.785]; // its corner
  const a: Pt = [0.595, 0.735];
  const b: Pt = [0.715, 0.635];
  const parts = [
    join(
      line([cx, 0], [cx, T]),
      path([[cx, T], F, K, G, F, [L, T], [L, B], [R, B], G, K], 0.012),
      text,
      lead,
      sig,
    ),
    cubic(sEnd, [sEnd[0] + 0.03, sEnd[1] - 0.03], [a[0] - 0.02, a[1] - 0.03], a, 10),
    path([a, V, b, V], 0.006),
    join(cubic(V, [V[0], V[1] + 0.04], [0.6, B - 0.01], [0.58, B], 10), line([0.58, B], [cx, B]), line([cx, B], [cx, 1])),
  ];
  if (!live(t)) return join(...parts);
  // the reaction: the tick is struck again, larger, and settles
  const k = 1 + 0.55 * kick(t, 0.3);
  const grow: Move = ([x, y]) => [V[0] + (x - V[0]) * k, V[1] + (y - V[1]) * k];
  return join(parts[0], moved(parts[1], grow, 'in'), moved(parts[2], grow), parts[3]);
}

// ---------------------------------------------------------------------------------------------------------------
// v3, MACD Monitor: a chart. The thread comes in as an arrow pointing up at the crossing of two wavy lines, draws each
// line out from the crossing and back, then the axes, and leaves through the foot of the x-axis.
function chart(t = 0): Pt[] {
  const ax = 0.17; // the y-axis
  const ay = 0.84; // the x-axis
  const top = 0.12;
  const xr = 0.86; // where the lines and the x-axis end
  const yc = 0.44;
  // the reaction: the crossing slides right and back
  const xc = cx + (live(t) ? 0.13 * (0.5 - 0.5 * Math.cos(2 * Math.PI * smoother(t))) : 0);
  // both lines carry the same wave, so they differ by a straight line and cross exactly once, at xc
  const wave = (x: number) => 0.024 * Math.sin(((x - ax) / (cx - ax)) * 2 * Math.PI);
  const A = (x: number) => yc - 0.56 * (x - xc) + wave(x); // rising: the fast line
  const Bf = (x: number) => yc + 0.3 * (x - xc) + wave(x); // flat, falling: the slow one
  const run = (fn: (x: number) => number, x0: number, x1: number): Pt[] => {
    const n = Math.max(6, Math.ceil(Math.abs(x1 - x0) / 0.01));
    return Array.from({ length: n + 1 }, (_, i) => {
      const x = x0 + ((x1 - x0) * i) / n;
      return [x, fn(x)] as Pt;
    });
  };
  const X: Pt = [xc, A(xc)];
  const tip: Pt = [xc, X[1] - 0.14];
  const barb = 0.045;
  const there = (fn: (x: number) => number, x1: number) => {
    const p = run(fn, xc, x1);
    return join(p, p.slice().reverse());
  };
  return join(
    line([cx, 0], tip),
    path([tip, [tip[0] - barb, tip[1] + barb], tip, [tip[0] + barb, tip[1] + barb], tip, X], 0.006),
    there(A, xr),
    there(Bf, xr),
    there(A, ax),
    run(Bf, xc, ax),
    path([[ax, Bf(ax)], [ax, top], [ax, ay], [xr, ay], [cx, ay]], 0.012),
    line([cx, ay], [cx, 1]),
  );
}

// ---------------------------------------------------------------------------------------------------------------
// v3, Bombay Decoded: a phone held upright, a reel playing on it. In through the top edge, once round the phone, down
// to the play triangle, round it, then the two caption bars, and out through the foot.
function reel(t = 0): Pt[] {
  const L = 0.31;
  const R = 0.69;
  const T = 0.1;
  const B = 0.9;
  // the reaction: the triangle swells once, and the captions step up a line and settle back
  const sw = 1 + 0.32 * kick(t, 0.32);
  const up = -0.055 * (live(t) ? ss(t / 0.25) * (1 - ss((t - 0.55) / 0.35)) : 0);
  const tc: Pt = [0.55, 0.425]; // the triangle's centre
  const tri = (p: Pt): Pt => [tc[0] + (p[0] - tc[0]) * sw, tc[1] + (p[1] - tc[1]) * sw];
  const A = tri([cx, 0.35]);
  const Bv = tri([cx, 0.5]);
  const C = tri([0.635, 0.425]);
  const b1 = 0.66 + up;
  const b2 = 0.73 + up;
  // the spine runs straight down the middle of the screen: the triangle and the two captions hang on it
  const bar = (y: number, l: number, r: number) => path([[cx, y], [l, y], [r, y], [cx, y]], 0.004);
  return join(
    line([cx, 0], [cx, T]),
    path([[cx, T], [R, T], [R, B], [L, B], [L, T], [cx, T]], 0.06),
    line([cx, T], A),
    path([A, C, Bv, A, Bv], 0.008),
    line(Bv, [cx, b1]),
    bar(b1, 0.38, 0.62),
    line([cx, b1], [cx, b2]),
    bar(b2, 0.42, 0.58),
    line([cx, b2], [cx, 1]),
  );
}

// ---------------------------------------------------------------------------------------------------------------
// v3, how a reel gets made: five beads down the rail, one beside each step of the list (PLAN-v3.md section 8.2). The
// slot is as tall as the list, so the drawing works in px of its slot: bead i is centred at (i + 0.5) / 5 of the
// height and g px across. Each bead is a unit-box picture entered at its top centre and left at its bottom centre:
// a magnifying glass, a page with two lines, a drop of paint, a clapperboard, a paper plane.
const BEADS: (() => Pt[])[] = [
  // research: a magnifying glass. Round the lens, back down its right side to the handle, out and back, on round to
  // the foot of the lens, and down
  () =>
    join(
      line([cx, 0], [cx, 0.08]),
      arc(cx, 0.38, 0.3, 0.3, -90, 270, 1, 0),
      arc(cx, 0.38, 0.3, 0.3, -90, 45, 1, 0),
      path([[cx + 0.212, 0.592], [0.86, 0.86], [cx + 0.212, 0.592]], 0.01),
      arc(cx, 0.38, 0.3, 0.3, 45, 90, 1, 0),
      line([cx, 0.68], [cx, 1]),
    ),
  // script: a page with two lines, both drawn out from its left edge and back
  () =>
    path(
      [[cx, 0], [cx, 0.06], [0.8, 0.06], [0.8, 0.94], [0.2, 0.94], [0.2, 0.06], [cx, 0.06], [0.2, 0.06], [0.2, 0.36], [0.64, 0.36], [0.2, 0.36], [0.2, 0.6], [0.56, 0.6], [0.2, 0.6], [0.2, 0.94], [cx, 0.94], [cx, 1]],
      0.02,
    ),
  // style: a drop of paint. Down its right side from the point, round the foot and up the left to the point, then down
  // the right side again and out of the foot
  () => {
    const right = cubic([cx, 0.04], [0.6, 0.2], [0.8, 0.38], [0.8, 0.62], 16);
    const foot = arc(cx, 0.62, 0.3, 0.3, 0, 180, 1, 0);
    const left = right.map(([x, y]) => [1 - x, y] as Pt).reverse();
    return join(line([cx, 0], [cx, 0.04]), right, foot, left, right, arc(cx, 0.62, 0.3, 0.3, 0, 90, 1, 0), line([cx, 0.92], [cx, 1]));
  },
  // build: a clapperboard, its arm open
  () => {
    const H: Pt = [0.14, 0.44]; // the hinge
    const H2: Pt = [0.12, 0.33];
    const E1: Pt = [0.84, 0.08];
    const E2: Pt = [0.87, 0.19];
    const M: Pt = [cx, H2[1] + ((E1[1] - H2[1]) * (cx - H2[0])) / (E1[0] - H2[0])];
    return path([[cx, 0], M, E1, E2, H, H2, M, H2, H, [0.86, 0.44], [0.86, 0.92], [0.14, 0.92], H, [0.14, 0.92], [cx, 0.92], [cx, 1]], 0.015);
  },
  // post: a paper plane, sent off
  () => {
    const N: Pt = [0.9, 0.1];
    const Lw: Pt = [0.08, 0.46];
    const F: Pt = [0.42, 0.58];
    const Bt: Pt = [0.56, 0.9];
    const M: Pt = [cx, Lw[1] + ((N[1] - Lw[1]) * (cx - Lw[0])) / (N[0] - Lw[0])];
    return path([[cx, 0], M, N, Bt, F, Lw, M, Lw, F, N, Bt, [cx, 1]], 0.008);
  },
];

function flow(t = 0, shape: Shape = { w: 72, h: 400 }): Pt[] {
  const { w, h } = shape;
  const x0 = w / 2;
  const g = Math.min(56, w - 4);
  const arrows = w >= 48;
  const out: Pt[] = [[x0, 0]];
  BEADS.forEach((bead, i) => {
    // the reaction: the beads hop in turn, 1 to 5, like a signal passing down the line
    const dy = live(t) ? -0.22 * g * hop((t - i * 0.13) / 0.36) : 0;
    const cy = ((i + 0.5) / 5) * h + dy;
    const top: Pt = [x0, cy - g / 2];
    out.push(...line(out[out.length - 1], top, 3));
    if (arrows) out.push(...rounded([top, [x0 - 6, top[1] - 6], top, [x0 + 6, top[1] - 6], top], 0.5, 1.5));
    out.push(...bead().map(([u, v]) => [x0 + (u - 0.5) * g, cy + (v - 0.5) * g] as Pt));
  });
  out.push(...line(out[out.length - 1], [x0, h], 3));
  return out.map(([x, y]) => [x / w, y / h] as Pt);
}

// ---------------------------------------------------------------------------------------------------------------
// v3, By night: a handheld microphone, tilted. In at the top of its head, once round it, the two grille lines across
// it, down one side of the handle and up the other, and out of its base as the cable, curving down to the bottom
// centre: the cable is the thread, and it runs on to the end of the page.
function mic(t = 0): Pt[] {
  const H: Pt = [0.6, 0.32]; // the head's centre
  const r = 0.15;
  const Bs: Pt = [0.35, 0.73]; // the base of the handle
  const ux = Bs[0] - H[0];
  const uy = Bs[1] - H[1];
  const ul = Math.hypot(ux, uy);
  const u: Pt = [ux / ul, uy / ul]; // along the mic, head to base
  const n: Pt = [-u[1], u[0]]; // across it
  const at = (d: number, s: number): Pt => [H[0] + u[0] * d + n[0] * s, H[1] + u[1] * d + n[1] * s];
  const ang = (p: Pt) => (Math.atan2(p[1] - H[1], p[0] - H[0]) * 180) / Math.PI;
  const round = (a0: number, a1: number) => arc(H[0], H[1], r, r, a0, a1, 1, 0);
  const chord = (d: number) => Math.sqrt(r * r - d * d);
  const E1a = at(-0.05, -chord(0.05));
  const E1b = at(-0.05, chord(0.05));
  const E2b = at(0.05, chord(0.05));
  const E2a = at(0.05, -chord(0.05));
  const w0 = 0.055;
  const K1 = at(chord(w0), -w0);
  const K2 = at(chord(w0), w0);
  const B1: Pt = [Bs[0] - n[0] * 0.035, Bs[1] - n[1] * 0.035];
  const B2: Pt = [Bs[0] + n[0] * 0.035, Bs[1] + n[1] * 0.035];
  // the reaction: two short sound arcs open beside the head, away from the handle, and close
  const open = live(t) ? Math.sin(Math.PI * smoother(t)) : 0;
  const q = ang(at(-r, 0)); // the side of the head facing away from the handle
  const sound: Pt[] = [];
  if (open > 0) {
    const s = 34 * open;
    const ring = (rr: number) => [...arc(H[0], H[1], rr, rr, q, q + s, 1, 0), ...arc(H[0], H[1], rr, rr, q + s, q - s, 1, 0), ...arc(H[0], H[1], rr, rr, q - s, q, 1, 0)];
    const r1 = r + 0.06 * open;
    const r2 = r + 0.12 * open;
    const spoke = (a: number, b: number) => line([H[0] + Math.cos((q * Math.PI) / 180) * a, H[1] + Math.sin((q * Math.PI) / 180) * a], [H[0] + Math.cos((q * Math.PI) / 180) * b, H[1] + Math.sin((q * Math.PI) / 180) * b], 0.008);
    sound.push(...spoke(r, r1), ...ring(r1), ...spoke(r1, r2), ...ring(r2), ...spoke(r2, r));
  }
  const top = -90;
  const a1 = ang(E1a);
  const a1b = ang(E1b);
  const a2b = ang(E2b);
  const a2 = ang(E2a);
  const k1 = ang(K1);
  // go the short way round between two points of the rim
  const short = (from: number, to: number) => {
    let d = to - from;
    while (d > 180) d -= 360;
    while (d < -180) d += 360;
    return round(from, from + d);
  };
  return join(
    cubic([cx, 0], [cx, 0.08], [H[0], 0.08], [H[0], H[1] - r], 12),
    round(top, q),
    sound,
    round(q, top + 360),
    short(top, a1),
    line(E1a, E1b),
    short(a1b, a2b),
    line(E2b, E2a),
    short(a2, k1),
    path([K1, B1, B2, K2, B2, Bs], 0.01),
    cubic(Bs, [Bs[0] + u[0] * 0.1, Bs[1] + u[1] * 0.1], [cx - 0.02, 0.86], [cx, 1], 16),
  );
}

// Closer: the signature and the paper plane, in their own module (signature.ts).

export const DRAWINGS: Record<string, Drawing> = {
  coin: { pts: coin, ms: 700, enter: 'top' },
  table: { pts: table, ms: 800, enter: 'top' },
  laptop: { pts: laptop, ms: 700, enter: 'top' },
  padlock: { pts: padlock, ms: 700, enter: 'top' },
  globe: { pts: globe, ms: 900, enter: 'top' },
  trophy: { pts: trophy, ms: 800, enter: 'top' },
  blocks: { pts: blocks, ms: 650, enter: 'top' },
  cup: { pts: cup, ms: 900, enter: 'top' },
  cap: { pts: cap, ms: 850, enter: 'top' },
  doc: { pts: doc, ms: 700, enter: 'top' },
  chart: { pts: chart, ms: 800, enter: 'top' },
  reel: { pts: reel, ms: 700, enter: 'top' },
  flow: { pts: flow, ms: 900, enter: 'top' },
  mic: { pts: mic, ms: 800, enter: 'top' },
  // v3: no longer the end: the plane flies on from the middle of the page (engine.ts, fly)
  plane: { pts: signature, moves: signatureTail, ms: 800, enter: 'right', wobble: 0.4, washFrom: 0.86 },
  end: { pts: end, ms: 700, enter: 'top', final: true },
};
