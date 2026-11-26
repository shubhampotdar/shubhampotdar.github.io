// The ten drawings. Each is one continuous polyline in a unit box: it enters at top centre (0.5, 0) and leaves at
// bottom centre (0.5, 1), except the paper plane, which enters from the right and is where the thread ends.
//
// One-line art has to double back on itself now and then: a closed shape that the thread enters at the top and leaves
// at the bottom cannot be drawn in one stroke without crossing through it or retracing an edge. These drawings retrace
// edges rather than cut through shapes. The hand-drawn warp is applied as a field over the plane (see kit.warp), so a
// retraced edge lands exactly on itself and reads as one line.

import { arc, cubic, join, line, rounded, type Pt } from './kit';

export interface Drawing {
  /** the polyline, unit coordinates; x spans the slot width, y the slot height */
  pts: () => Pt[];
  /** where the thread comes in */
  enter: 'top' | 'right';
  /** the thread ends here (no exit) */
  final?: boolean;
}

const cx = 0.5;
const path = (way: Pt[], r = 0.03) => rounded(way, r);

// ---------------------------------------------------------------------------------------------------------------
// Toku: a stablecoin. The thread comes down through the top of the coin, runs once round the outer rim and once round
// the inner rim (stepping between them along the line of the $'s bar), drops into the top of the S, draws it, and
// leaves straight down as the lower end of the bar, out through the bottom of the coin.
function coin(): Pt[] {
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
  return join(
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
}

// ---------------------------------------------------------------------------------------------------------------
// Firstwork: a woven table, for the grid that stays smooth past a million rows. Serpentine rows (the first two close
// together as a header), then serpentine columns; the turns tuck just outside the frame like stitches.
function table(): Pt[] {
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
  return pts;
}

// ---------------------------------------------------------------------------------------------------------------
// Rippling (device management): a laptop. The thread lands on the lid, draws it, comes down the screen as a download
// arrow (something being pushed to the device), draws the deck, and leaves as the charging cable.
function laptop(): Pt[] {
  const top = 0.17;
  const hinge = 0.6;
  const L = 0.2;
  const R = 0.8;
  const front = 0.715;
  const tip: Pt = [cx, 0.475];
  const barb = 0.075;
  const BR: Pt = [R, hinge];
  const FR: Pt = [0.91, front];
  return join(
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
}

// ---------------------------------------------------------------------------------------------------------------
// Rippling SWE 2 (Activation Lock): a padlock. The thread arrives as the shackle, runs round the body, climbs back
// over the shackle and drops through the keyhole on its way out.
function padlock(): Pt[] {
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
  return join(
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
}

// ---------------------------------------------------------------------------------------------------------------
// Rippling SWE (globalization): a globe. The thread is the central meridian; the rim, a second meridian, a latitude
// and the equator hang off it as loops.
function globe(): Pt[] {
  const cy = 0.48;
  const R = 0.36;
  const N: Pt = [cx, cy - R];
  const S: Pt = [cx, cy + R];
  const lat = cy - 0.19;
  const latR = Math.sqrt(R * R - (lat - cy) ** 2);
  const mer = (a0: number, a1: number) => arc(cx, cy, R, R, a0, a1, 1, 0).map(([x, y]) => [cx + (x - cx) * 0.42, y] as Pt);
  return join(
    line([cx, 0], N),
    arc(cx, cy, R, R, -90, 270, 1, 0.008),
    mer(-90, 90),
    mer(90, 270),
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
function trophy(): Pt[] {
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
  return join(
    line([cx, 0], [cx, rim]),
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
    line([cx, pb], [cx, 1]),
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Rippling intern (the component library): building blocks, one stacked on two.
function blocks(): Pt[] {
  const t0 = 0.17; // top of the top block
  const mid = 0.5; // where the top block sits on the bottom two
  const b1 = 0.83; // bottom
  const tl = 0.335;
  const tr = 0.665;
  const l = 0.17;
  const r = 0.83;
  return join(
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
}

// ---------------------------------------------------------------------------------------------------------------
// NEC (Java): a coffee cup. The thread arrives as the steam, then draws the cup, the handle and the saucer.
function cup(): Pt[] {
  const rimY = 0.4;
  const cl = 0.25;
  const cr = 0.71;
  const ccx = (cl + cr) / 2;
  const bottom = 0.76;
  const steam: Pt[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    steam.push([cx + (ccx - cx) * t + 0.055 * Math.sin(t * Math.PI * 2.4) * (1 - t * 0.5), 0.04 + t * (rimY - 0.06)]);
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
function cap(): Pt[] {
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
  return join(
    line([cx, 0], N),
    path([N, W, SL, S, SR], 0.015),
    skull,
    path([SL, S, SR, E, N, C, E], 0.015),
    cubic(E, [0.91, 0.42], [0.89, 0.55], hang, 14),
    // the tassel: a small fringe
    path([hang, [0.86, 0.76], [0.9, 0.76], hang, [0.88, 0.76]], 0.004),
    cubic([0.88, 0.76], [0.88, 0.9], [cx, 0.86], [cx, 1], 24),
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Closer: a paper plane. The thread comes in from the right, loops the loop, climbs, and becomes the plane, which
// points up and away. The thread ends at its nose. Designed for a 220 x 150 slot: x and y are fractions of the slot.
function plane(): Pt[] {
  const k = 150 / 220; // x-units per y-unit, so round things stay round
  const enter: Pt = [1, 0.72];
  // loop-the-loop: a circle that drifts left as it turns, so the path crosses itself
  const lc: Pt = [0.7, 0.55];
  const lr = 0.17;
  const loop: Pt[] = [];
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    const a = ((90 + 360 * t) * Math.PI) / 180;
    loop.push([lc[0] + (lr * Math.cos(a) - 0.2 * t) * k, lc[1] + lr * Math.sin(a)]);
  }
  // the plane, pointing up and to the left; local frame points along +x, then rotated and placed
  const heading = (-152 * Math.PI) / 180;
  const size = 0.5;
  const origin: Pt = [0.22, 0.31];
  const P = ([x, y]: Pt): Pt => {
    const c = Math.cos(heading);
    const s = Math.sin(heading);
    return [origin[0] + (x * c - y * s) * size * k, origin[1] + (x * s + y * c) * size];
  };
  const nose = P([0.62, 0]);
  const wing = P([-0.45, -0.42]);
  const fold = P([-0.2, 0.02]);
  const keel = P([-0.3, 0.38]);
  const last = loop[loop.length - 1];
  return join(
    cubic(enter, [0.9, 0.72], [0.8, lc[1] + lr], loop[0], 18),
    loop,
    cubic(last, [last[0] - 0.12, last[1]], [fold[0] + 0.1, fold[1] + 0.22], fold, 24),
    path([fold, wing, nose, keel, fold, nose], 0.006),
  );
}

export const DRAWINGS: Record<string, Drawing> = {
  coin: { pts: coin, enter: 'top' },
  table: { pts: table, enter: 'top' },
  laptop: { pts: laptop, enter: 'top' },
  padlock: { pts: padlock, enter: 'top' },
  globe: { pts: globe, enter: 'top' },
  trophy: { pts: trophy, enter: 'top' },
  blocks: { pts: blocks, enter: 'top' },
  cup: { pts: cup, enter: 'top' },
  cap: { pts: cap, enter: 'top' },
  plane: { pts: plane, enter: 'right', final: true },
};
