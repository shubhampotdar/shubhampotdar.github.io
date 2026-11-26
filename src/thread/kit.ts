// A tiny kit for one-line drawings. Everything is a polyline: an array of [x, y] points.
// Drawings are designed in a unit box; the engine maps them onto their slot in document pixels.

export type Pt = [number, number];

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

export function lenOf(pts: Pt[]) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}

/** Straight line, sampled densely so later smoothing and wobble have points to work with. */
export function line(a: Pt, b: Pt, step = 0.012): Pt[] {
  const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) out.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  return out;
}

/** Cubic Bézier. */
export function cubic(a: Pt, c1: Pt, c2: Pt, b: Pt, n?: number): Pt[] {
  const m = n ?? Math.max(8, Math.ceil((Math.hypot(c1[0] - a[0], c1[1] - a[1]) + Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) + Math.hypot(b[0] - c2[0], b[1] - c2[1])) / 0.012));
  const out: Pt[] = [];
  for (let i = 0; i <= m; i++) {
    const t = i / m;
    const u = 1 - t;
    out.push([
      u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0],
      u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1],
    ]);
  }
  return out;
}

/**
 * Elliptical arc (or a spiral when r0 != r1), angles in degrees, 0 = +x, 90 = +y (down).
 * A faint, deterministic irregularity in the radius keeps circles from looking machine-made.
 */
export function arc(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, squash = 1, irregular = 0.012): Pt[] {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 5));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const r = (r0 + (r1 - r0) * t) * (1 + irregular * Math.sin(a * 2.3 + r0 * 9));
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a) * squash]);
  }
  return out;
}

/** Chaikin corner cutting: rounds corners, keeps both end points. */
export function chaikin(pts: Pt[], rounds = 2): Pt[] {
  let p = pts;
  for (let k = 0; k < rounds; k++) {
    const out: Pt[] = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [x0, y0] = p[i];
      const [x1, y1] = p[i + 1];
      out.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25], [x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]);
    }
    out.push(p[p.length - 1]);
    p = out;
  }
  return p;
}

/**
 * A path through waypoints with rounded corners: each corner is cut with radius r (in the units of the points),
 * so straight runs stay straight. Returns dense points.
 */
export function rounded(way: Pt[], r: number, step = 0.012): Pt[] {
  const out: Pt[] = [];
  const push = (p: Pt) => {
    const q = out[out.length - 1];
    if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-9) out.push(p);
  };
  let from = way[0];
  for (let i = 1; i < way.length; i++) {
    const corner = way[i];
    const next = way[i + 1];
    if (!next) {
      for (const p of line(from, corner, step)) push(p);
      break;
    }
    const d0 = Math.hypot(corner[0] - way[i - 1][0], corner[1] - way[i - 1][1]);
    const d1 = Math.hypot(next[0] - corner[0], next[1] - corner[1]);
    const rr = Math.min(r, d0 / 2, d1 / 2);
    const a: Pt = [corner[0] + ((way[i - 1][0] - corner[0]) * rr) / d0, corner[1] + ((way[i - 1][1] - corner[1]) * rr) / d0];
    const b: Pt = [corner[0] + ((next[0] - corner[0]) * rr) / d1, corner[1] + ((next[1] - corner[1]) * rr) / d1];
    for (const p of line(from, a, step)) push(p);
    // quadratic-ish corner via a cubic whose handles sit on the corner
    const k = 0.55;
    for (const p of cubic(a, [a[0] + (corner[0] - a[0]) * k * 1.8, a[1] + (corner[1] - a[1]) * k * 1.8], [b[0] + (corner[0] - b[0]) * k * 1.8, b[1] + (corner[1] - b[1]) * k * 1.8], b, 10)) push(p);
    from = b;
  }
  return out;
}

/** Join polylines end to end, dropping points that repeat. */
export function join(...parts: Pt[][]): Pt[] {
  const out: Pt[] = [];
  for (const part of parts)
    for (const p of part) {
      const q = out[out.length - 1];
      if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-6) out.push(p);
    }
  return out;
}

/** Resample to roughly even spacing. */
export function resample(pts: Pt[], step: number): Pt[] {
  if (pts.length < 2) return pts.slice();
  const out: Pt[] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d === 0) continue;
    let t = step - carry;
    while (t <= d) {
      out.push([x0 + ((x1 - x0) * t) / d, y0 + ((y1 - y0) * t) / d]);
      t += step;
    }
    carry = d - (t - step);
  }
  const last = pts[pts.length - 1];
  const q = out[out.length - 1];
  if (Math.hypot(q[0] - last[0], q[1] - last[1]) > step * 0.25) out.push(last);
  else out[out.length - 1] = last;
  return out;
}

/**
 * Hand-drawn wobble: a slow, deterministic sideways drift along the line, in the same units as the points.
 * Pinned to zero at both ends so entry and exit points stay exact.
 */
export function wobble(pts: Pt[], amp: number, wavelength: number, seed: number): Pt[] {
  if (amp <= 0 || pts.length < 3) return pts;
  const total = lenOf(pts);
  const ramp = Math.min(wavelength * 0.6, total / 4);
  const out: Pt[] = [];
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const tl = Math.hypot(tx, ty) || 1;
    const env = smoothstep(s / ramp) * smoothstep((total - s) / ramp);
    const w = (2 * Math.PI * s) / wavelength;
    const n = amp * env * (0.65 * Math.sin(w + seed) + 0.35 * Math.sin(w * 2.71 + seed * 1.7));
    out.push([pts[i][0] - (ty / tl) * n, pts[i][1] + (tx / tl) * n]);
  }
  return out;
}

/**
 * Hand-drawn warp: a smooth displacement field over the plane, so a line drawn twice over the same place stays one
 * line (unlike a wobble along the path). `pins` are points that must not move (where the thread enters and leaves).
 */
export function warp(pts: Pt[], amp: number, scale: number, seed: number, pins: Pt[], pinR: number): Pt[] {
  if (amp <= 0) return pts;
  return pts.map(([x, y]) => {
    const u = x / scale;
    const v = y / scale;
    const dx = 0.6 * Math.sin(u * 1.3 + v * 0.7 + seed) + 0.4 * Math.sin(u * 2.9 - v * 1.7 + seed * 2.1);
    const dy = 0.6 * Math.sin(v * 1.1 - u * 0.8 + seed * 1.3) + 0.4 * Math.sin(v * 2.3 + u * 1.9 + seed * 0.7);
    let env = 1;
    for (const p of pins) env *= smoothstep(Math.hypot(x - p[0], y - p[1]) / pinR);
    return [x + amp * env * dx, y + amp * env * dy];
  });
}
