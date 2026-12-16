// Connectors: the loose thread between one drawing and the next, in document pixels.
// A connector leaves its start along the direction the thread is already travelling, settles onto the rail
// (desktop: the centre line of the drawings column; phone: the centre of the lane at the right edge), runs down it with
// a slow sway, and turns into the next drawing's entry. Bends only ever happen in bands that hold no text.
// A long plain run gets a loop-the-loop or two (the same line crossing itself once), so the rail has some character.

import { cubic, join, lenOf, smoothstep, type Pt } from './kit';

const SWAY_AMP = 7; // px
const SWAY_WAVE = 330; // px
const LOOP_ONE = 480; // px: a free run longer than this gets one loop, near 40% of the way down
const LOOP_TWO = 1100; // px: longer than this, a second near 72%, on the other side

export interface Box2 {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * A loop-the-loop: a prolate trochoid that leaves and rejoins a straight line travelling along `dir`, bulging to one
 * side by `2b`, crossing itself once. Points from t = -π to π; both ends are on the line, heading along it.
 */
function loopPoints(c: Pt, dir: Pt, b: number, a: number, side: number, n = 44): Pt[] {
  const nx = -dir[1] * side;
  const ny = dir[0] * side;
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = -Math.PI + (2 * Math.PI * i) / n;
    const along = a * t - b * Math.sin(t);
    const across = b * (1 + Math.cos(t));
    out.push([c[0] + dir[0] * along + nx * across, c[1] + dir[1] * along + ny * across]);
  }
  return out;
}

const sway = (x: number, y: number, env: number) => x + SWAY_AMP * env * Math.sin((2 * Math.PI * y) / SWAY_WAVE);

/** Vertical run down the rail with a sway that is a pure function of y, pinned to zero at both ends, and loops. */
export function railRun(x: number, y0: number, y1: number, loop?: { d: number; sides: number[]; clear: (b: Box2) => boolean }): Pt[] {
  const span = y1 - y0;
  if (span <= 0.5) return [[x, y0]];
  const ramp = Math.min(110, span / 3);
  const envAt = (y: number) => smoothstep((y - y0) / ramp) * smoothstep((y1 - y) / ramp);

  // where the loops go, and on which side (or none, if a loop would come near text)
  const loops: { yc: number; pts: Pt[]; h: number }[] = [];
  if (loop) {
    const b = loop.d / 2;
    const a = b * 0.2; // small a: a round loop that crosses itself, like a cursive l
    const h = a * Math.PI; // half the length of rail a loop takes up
    const want = span > LOOP_TWO ? [0.4, 0.72] : span > LOOP_ONE ? [0.4] : [];
    want.forEach((f, i) => {
      const yc = y0 + span * f;
      for (const side of i === 0 ? loop.sides : [...loop.sides].reverse()) {
        const raw = loopPoints([0, yc], [0, 1], b, a, side);
        const pts = raw.map(([dx, y]) => [sway(x + dx, y, envAt(y)), y] as Pt);
        const xs = pts.map((p) => p[0]);
        const box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: yc - h - b, y1: yc + h + b };
        if (loop.clear(box)) {
          loops.push({ yc, pts, h });
          break;
        }
      }
    });
  }

  const out: Pt[] = [];
  const n = Math.max(2, Math.ceil(span / 5));
  let li = 0;
  for (let i = 0; i <= n; i++) {
    const y = y0 + (span * i) / n;
    const next = loops[li];
    if (next && y >= next.yc - next.h) {
      out.push(...next.pts);
      li++;
      continue;
    }
    if (loops.some((l) => y > l.yc - l.h && y < l.yc + l.h)) continue;
    out.push([sway(x, y, envAt(y)), y]);
  }
  return out;
}

/**
 * Tie a small knot into a polyline at arc length `s` (the loose end at the top of the page ends in one). Returns the
 * new polyline and the arc length at which the knot is finished.
 */
export function knotAt(pts: Pt[], s: number, d: number, side: number): { pts: Pt[]; end: number } {
  const b = d / 2;
  const a = b * 0.26;
  const h = a * Math.PI;
  // the point at arc length s, and the direction there
  let acc = 0;
  let k = 1;
  for (; k < pts.length; k++) {
    const seg = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    if (acc + seg >= s) break;
    acc += seg;
  }
  if (k >= pts.length) return { pts, end: lenOf(pts) };
  const [px, py] = pts[k - 1];
  const [qx, qy] = pts[k];
  const sl = Math.hypot(qx - px, qy - py) || 1;
  const dir: Pt = [(qx - px) / sl, (qy - py) / sl];
  const t = (s - acc) / sl;
  const c: Pt = [px + (qx - px) * t, py + (qy - py) * t];
  // drop the points within h of the knot's centre (along the line), put the knot there
  const before = pts.filter((_, i) => i < k && Math.hypot(pts[i][0] - c[0], pts[i][1] - c[1]) > h);
  const after = pts.filter((_, i) => i >= k && Math.hypot(pts[i][0] - c[0], pts[i][1] - c[1]) > h);
  const knot = loopPoints(c, dir, b, a, side, 28);
  const out = join(before, knot, after);
  return { pts: out, end: lenOf(join(before, knot)) };
}

const steps = (a: Pt, b: Pt) => Math.max(12, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));

export interface ConnectorSpec {
  from: Pt;
  /** unit direction the thread is travelling as it leaves `from` */
  fromDir: Pt;
  to: Pt;
  /** unit direction the thread should be travelling as it arrives at `to` */
  toDir: Pt;
  rail: number;
  /** vertical room below `from` for the turn onto the rail */
  outRoom: number;
  /** vertical room above `to` for the turn off the rail */
  inRoom: number;
  /** keep every point left of this x (the viewport edge, less a margin) */
  maxX: number;
  /** loops on the free run: their diameter, the sides to try in order, and a test that a box is clear of text */
  loop?: { d: number; sides: number[]; clear: (b: Box2) => boolean };
}

/** The connector's points, and where its free vertical run starts and ends (y), which is the part that can sway. */
export function connector(c: ConnectorSpec): { pts: Pt[]; y0: number; y1: number } {
  const { from, fromDir, to, toDir, rail } = c;
  const parts: Pt[][] = [];
  const total = to[1] - from[1];
  let outRoom = Math.abs(from[0] - rail) < 0.5 && fromDir[0] === 0 ? 0 : c.outRoom;
  let inRoom = Math.abs(to[0] - rail) < 0.5 && toDir[0] === 0 ? 0 : c.inRoom;
  // never let the two turns overlap
  if (outRoom + inRoom > total) {
    const k = total / (outRoom + inRoom);
    outRoom *= k;
    inRoom *= k;
  }
  const yOut = from[1] + outRoom;
  const yIn = to[1] - inRoom;

  if (outRoom > 0) {
    const end: Pt = [rail, yOut];
    // reach along the incoming direction, limited so the bend stays on screen
    let reach = Math.min(outRoom * 0.55, 90);
    if (fromDir[0] > 0.01) reach = Math.min(reach, (c.maxX - from[0]) / fromDir[0] / 0.75);
    reach = Math.max(reach, 0);
    const c1: Pt = [from[0] + fromDir[0] * reach, from[1] + fromDir[1] * reach];
    const c2: Pt = [rail, yOut - outRoom * 0.5];
    parts.push(cubic(from, c1, c2, end, steps(from, end)));
  } else parts.push([from]);

  parts.push(railRun(rail, yOut, yIn, c.loop));

  if (inRoom > 0) {
    const start: Pt = [rail, yIn];
    if (toDir[0] === 0) {
      // S-bend between two verticals
      parts.push(cubic(start, [rail, yIn + inRoom * 0.5], [to[0], to[1] - inRoom * 0.5], to, steps(start, to)));
    } else {
      // turn from falling down the rail to travelling along toDir
      const run = Math.abs(rail - to[0]);
      // (a short run, as on a phone, still turns on a round corner rather than a kink)
      const lead = Math.max(run * 0.5, Math.min(inRoom * 0.5, 30, run * 0.95));
      parts.push(cubic(start, [rail, yIn + inRoom * 0.6], [to[0] - toDir[0] * lead, to[1]], to, steps(start, to) + 12));
    }
  } else parts.push([to]);

  return { pts: join(...parts), y0: yOut, y1: yIn };
}

export interface FlightSpec {
  /** the fold of the parked plane, where the thread leaves the signature */
  F: Pt;
  /** the plane's heading there, radians */
  heading: number;
  /** x of the rail the thread came down to the signature */
  Rin: number;
  /** the signature slot's foot, y */
  slotBottom: number;
  /** the next station's entry, and the direction the thread arrives in */
  to: Pt;
  toDir: Pt;
  /** the lane's width on phones (0 on wider screens), and its centre */
  lane: number;
  laneX: number;
  maxX: number;
  clear: (b: Box2) => boolean;
}

/**
 * v3, the flight (PLAN-v3.md section 6.3): from the plane's fold, up along its heading in an arch over the rail the
 * thread came down (crossing it once), a loop-the-loop on wide screens, a dive down just outside that rail, a merge
 * back onto the rail, and the ordinary run down to the next station. Only the last run may sway.
 */
export function flight(c: FlightSpec): { pts: Pt[]; y0: number; y1: number; loop: boolean } {
  const { F, lane } = c;
  const off = lane ? 14 : 56;
  const Rout = Math.min(c.Rin + off, c.maxX - 2);
  const dx = Rout - F[0];
  const T: Pt = [Rout, F[1] + (lane ? 20 : 10)];
  const reach = 0.5 * dx;
  const rise = Math.min(150, Math.max(56, 0.48 * dx));
  const arch = cubic(F, [F[0] + reach * Math.cos(c.heading), F[1] + reach * Math.sin(c.heading)], [Rout, F[1] - rise], T, steps(F, T) + 24);
  const parts: Pt[][] = [arch];
  let yM = c.slotBottom + (lane ? 40 : 50);
  let y = T[1];
  let looped = false;
  if (!lane) {
    const d = Math.min(84, c.maxX - Rout - 12);
    if (d >= 60) {
      const b = d / 2;
      const a = 0.2 * b;
      const h = a * Math.PI;
      const yc = Math.max(T[1] + 70, T[1] + h + 8);
      // on the side away from the page (to the right)
      const pts = loopPoints([Rout, yc], [0, 1], b, a, -1);
      const xs = pts.map((p) => p[0]);
      // (the dive runs on past the loop if it needs the room: it is well clear of the page out there)
      if (c.clear({ x0: Math.min(...xs), x1: Math.max(...xs), y0: yc - h - b, y1: yc + h + b })) {
        parts.push(line2(T, [Rout, yc - h]), pts);
        y = yc + h;
        yM = Math.max(yM, y + 24);
        looped = true;
      }
    }
  }
  parts.push(line2([Rout, y], [Rout, yM]));
  const m = lane ? 90 : 120;
  const Rc = lane ? c.laneX : c.to[0];
  parts.push(cubic([Rout, yM], [Rout, yM + m / 2], [Rc, yM + m / 2], [Rc, yM + m], 28));
  const run = connector({ from: [Rc, yM + m], fromDir: [0, 1], to: c.to, toDir: c.toDir, rail: Rc, outRoom: 0, inRoom: lane ? 40 : 0, maxX: c.maxX });
  parts.push(run.pts);
  return { pts: join(...parts), y0: run.y0, y1: run.y1, loop: looped };
}

function line2(a: Pt, b: Pt): Pt[] {
  const n = Math.max(2, Math.ceil(Math.abs(b[1] - a[1]) / 5));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) out.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  return out;
}
