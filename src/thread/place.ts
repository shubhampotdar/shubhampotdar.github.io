// Map a drawing from its unit box onto a slot in document pixels, with the hand-drawn warp applied in pixels
// (so every drawing has the same quality of line at every size).
import { DRAWINGS } from './drawings';
import { chaikin, resample, warp, type Pt } from './kit';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const seedOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7) / 37;

/** The drawing in its slot. `t` is its reaction, 0..1 (0, the default, is the drawing at rest). */
export function placeDrawing(name: string, box: Box, t = 0): Pt[] {
  const d = DRAWINGS[name];
  if (!d) return [];
  const unit = chaikin(d.pts(t), 2);
  const px = resample(
    unit.map(([u, v]) => [box.x + u * box.w, box.y + v * box.h] as Pt),
    1.2,
  );
  const size = Math.min(box.w, box.h);
  return warp(px, (0.5 + size / 280) * (d.wobble ?? 1), 7 + size / 16, seedOf(name), [px[0], px[px.length - 1]], 14);
}

/** Where the thread enters a drawing, and the direction it is travelling when it gets there. */
export function entryOf(name: string, box: Box): { at: Pt; dir: Pt } {
  return DRAWINGS[name]?.enter === 'right'
    ? { at: [box.x + box.w, box.y + box.h * DRAWINGS[name].pts()[0][1]], dir: [-1, 0] }
    : { at: [box.x + box.w / 2, box.y], dir: [0, 1] };
}
