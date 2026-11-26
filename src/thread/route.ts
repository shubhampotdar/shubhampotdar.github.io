// Connectors: the loose thread between one drawing and the next, in document pixels.
// A connector leaves its start along the direction the thread is already travelling, settles onto the rail
// (desktop: the centre line of the drawings column; phone: the centre of the lane at the right edge), runs down it with
// a slow sway, and turns into the next drawing's entry. Bends only ever happen in bands that hold no text.

import { cubic, join, smoothstep, type Pt } from './kit';

const SWAY_AMP = 7; // px
const SWAY_WAVE = 330; // px

/** Vertical run down the rail with a sway that is a pure function of y, pinned to zero at both ends. */
export function railRun(x: number, y0: number, y1: number): Pt[] {
  const span = y1 - y0;
  if (span <= 0.5) return [[x, y0]];
  const n = Math.max(2, Math.ceil(span / 5));
  const ramp = Math.min(110, span / 3);
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const y = y0 + (span * i) / n;
    const env = smoothstep((y - y0) / ramp) * smoothstep((y1 - y) / ramp);
    out.push([x + SWAY_AMP * env * Math.sin((2 * Math.PI * y) / SWAY_WAVE), y]);
  }
  return out;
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
}

export function connector(c: ConnectorSpec): Pt[] {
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

  parts.push(railRun(rail, yOut, yIn));

  if (inRoom > 0) {
    const start: Pt = [rail, yIn];
    if (toDir[0] === 0) {
      // S-bend between two verticals
      parts.push(cubic(start, [rail, yIn + inRoom * 0.5], [to[0], to[1] - inRoom * 0.5], to, steps(start, to)));
    } else {
      // turn from falling down the rail to travelling along toDir
      const run = Math.abs(rail - to[0]);
      parts.push(cubic(start, [rail, yIn + inRoom * 0.6], [to[0] - toDir[0] * run * 0.5, to[1]], to, steps(start, to) + 12));
    }
  } else parts.push([to]);

  return join(...parts);
}
