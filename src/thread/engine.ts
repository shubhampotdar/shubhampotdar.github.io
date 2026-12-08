// The thread engine.
//
// One thread: the portrait (drawn through a mask of its traced strokes), then for every station a connector and a
// drawing, ending at the paper plane. Every segment owns a vertical band of the document. Two horizontal lines ride
// the viewport: the head line draws a segment as it sweeps down through its band, the tail line pulls it back out.
// Scroll position is the only clock (the portrait's one-off draw-in on load is the single exception), so the whole
// thing reverses exactly.

import { DRAWINGS } from './drawings';
import { clamp01, lenOf, smoothstep, type Pt } from './kit';
import { entryOf, placeDrawing, type Box } from './place';
import { connector, knotAt, type Box2 } from './route';

const HEAD_LINE = 0.72; // the thread's tip rides this far down the viewport
const TAIL_LINE = 0.1; // whatever rises above this line is pulled back out
const UNRAVEL = 0.62; // viewport heights of scroll that pull the whole portrait out
const RAMP = 0.6; // over the last RAMP viewport heights of scroll the head line slides to the bottom edge
const INTRO_MS = 2800; // the portrait draws itself once on load
// If the reader scrolls during the intro, the draw-in speeds up, and the thread then runs along its own length to catch
// up with them: it closes the distance with a short exponential ease (CATCH_TAU) but never slower than CATCH_MIN.
const INTRO_SCROLLED = 6;
const CATCH_TAU = 110; // ms
const CATCH_MIN = 1500; // px/s
const HINT_PX = 110; // the loose end that dangles from the table line once the portrait is drawn (80 on phones)
const HINT_PX_PHONE = 80;
const KNOT = 9; // px: the small knot it ends in
const LOOP_D = 26; // px: loops on long runs of the rail (17 in the phone lane)
const LOOP_D_PHONE = 17;
const TEXT_CLEAR = 6; // px: a loop keeps at least this far from any text box

const NS = 'http://www.w3.org/2000/svg';
const root = document.documentElement;
const svg = document.getElementById('thread') as unknown as SVGSVGElement | null;
const portrait = document.getElementById('portrait');
const main = document.getElementById('main');
const nav = document.getElementById('nav');

interface Seg {
  path: SVGPathElement;
  len: number;
  a: number; // last shown stretch, to skip unchanged work
  b: number;
  vis: boolean; // what the DOM currently says, so each frame touches as few attributes as possible
  full: boolean; // no dash attributes: the whole path shows
}
interface PortraitSeg {
  targets: Element[]; // what it shows: its own ink, and the shared groups it is the earlier or later stroke of
  path: SVGPathElement; // its centreline, inside its own mask
  ref: string; // url(#pmN)
  len: number;
  a: number;
  b: number;
  shown: boolean; // what the DOM currently says
  masked: boolean;
  c0: number; // share of the portrait's length before this stroke
  c1: number;
}
interface LineSeg extends Seg {
  el?: HTMLElement; // drawings: the station, which carries the wash's --k
  k: number;
  h0: number; // head band
  h1: number;
  t0: number; // tail band
  t1: number;
  cum: number; // thread length before this segment
  first: boolean;
  final: boolean;
  name?: string; // drawings only
  box?: Box;
}

let pSegs: PortraitSeg[] = [];
let lSegs: LineSeg[] = [];
let vh = innerHeight;
let maxScroll = 0;
let portraitPx = 1; // portrait length in screen px, for the intro
let hint = 0; // loose end, as a fraction of the first connector
let width = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// intro state
let introT = 0; // 0..1 over INTRO_MS
let catchPx = 0; // after the draw-in: how far along the line the thread has caught up, px
let scrollReach = 0; // how far along the line the scroll position says the head should be, px
let introDone = false;
let lastTick = 0;
let lastU = NaN; // the portrait only needs work when its head or tail has moved
let lastShare = NaN;
let navScrolled = false;
let lastP = -1; // scroll progress written to the nav
let lastDisc = -1; // the portrait's disc, written to the portrait
const threadLen = document.querySelector<HTMLElement>('.thread-len');

// With ?perf in the URL, the time each frame's script takes is recorded (scripts/check.mjs reads it).
const perf: number[] | null = location.search.includes('perf') ? [] : null;
const perfWorst: number[] = []; // [ms, scrollY] of the slowest frame

// A small read-only window into the engine, for the acceptance checks in scripts/check.mjs.
(window as unknown as { __thread: unknown }).__thread = {
  segments: () => lSegs.map((l) => ({ name: l.name ?? null, box: l.box ?? null, a: l.a, b: l.b, len: l.len })),
  portrait: () => pSegs.map((p) => ({ a: p.a, b: p.b })),
  introDone: () => introDone,
  perf: () => perf,
  perfWorst: () => perfWorst,
  resetPerf: () => {
    if (perf) perf.length = 0;
    perfWorst.length = 0;
  },
  /** Mean cost of a frame that moves the scroll position between `from` and `to`, in ms (timer is coarse, so average). */
  bench: (from: number, to: number, reps = 20) => {
    const t0 = performance.now();
    for (let i = 0; i < reps; i++) {
      frame(from);
      frame(to);
    }
    const ms = (performance.now() - t0) / (2 * reps);
    frame();
    return ms;
  },
};
// If the fallback timer already gave up on us (slow load), skip the draw-in rather than flash the portrait away.
const late = !root.classList.contains('js');
root.classList.add('js');

/** Show only the stretch a..b (fractions of length) of one path. Positive dash offset, no zero-length dash. */
function show(seg: Seg, a: number, b: number) {
  if (seg.a === a && seg.b === b) return;
  seg.a = a;
  seg.b = b;
  const B = (b - a) * seg.len;
  const p = seg.path;
  if (B < 0.5) {
    if (seg.vis) p.setAttribute('visibility', 'hidden');
    seg.vis = false;
    return;
  }
  if (!seg.vis) p.setAttribute('visibility', 'visible');
  seg.vis = true;
  if (a === 0 && b === 1) {
    if (!seg.full) {
      p.removeAttribute('stroke-dasharray');
      p.removeAttribute('stroke-dashoffset');
    }
    seg.full = true;
    return;
  }
  seg.full = false;
  const A = a * seg.len;
  const G = seg.len + 20;
  p.setAttribute('stroke-dasharray', `${B.toFixed(2)} ${G.toFixed(2)}`);
  p.setAttribute('stroke-dashoffset', (B + G - A).toFixed(2));
}

/**
 * Show the stretch a..b of one portrait stroke. Hidden when nothing of it is drawn, its own ink unmasked when all of it
 * is, and only while it is part-drawn is its ink shown through its own mask (its centreline, dashed to the stretch).
 * So a stroke never uncovers the ink of the strokes it crosses, and at most a few masks are live at any moment.
 */
function showPiece(seg: PortraitSeg, a: number, b: number) {
  if (seg.a === a && seg.b === b) return;
  seg.a = a;
  seg.b = b;
  const B = (b - a) * seg.len;
  const t = seg.targets;
  if (B < 0.5) {
    if (seg.shown) for (const el of t) el.setAttribute('visibility', 'hidden');
    seg.shown = false;
    return;
  }
  if (!seg.shown) for (const el of t) el.removeAttribute('visibility');
  seg.shown = true;
  if (a === 0 && b === 1) {
    if (seg.masked) for (const el of t) el.removeAttribute('mask');
    seg.masked = false;
    return;
  }
  const A = a * seg.len;
  const G = seg.len + 20;
  seg.path.setAttribute('stroke-dasharray', `${B.toFixed(2)} ${G.toFixed(2)}`);
  seg.path.setAttribute('stroke-dashoffset', (B + G - A).toFixed(2));
  if (!seg.masked) for (const el of t) el.setAttribute('mask', seg.ref);
  seg.masked = true;
}

const dOf = (pts: Pt[]) => {
  let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
  for (let i = 1; i < pts.length; i++) d += 'L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
  return d;
};

const docBox = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
};

/** A stable viewport height: the small viewport, so mobile toolbars appearing and hiding never move the lines. */
function stableVh() {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  const h = probe.offsetHeight || innerHeight;
  probe.remove();
  return h;
}

function build() {
  if (!svg || !portrait || !main) return;
  svg.replaceChildren();
  svg.style.width = '0px';
  svg.style.height = '0px';
  width = root.clientWidth;
  vh = stableVh();
  const H = root.scrollHeight;
  maxScroll = Math.max(0, H - innerHeight);
  svg.style.width = width + 'px';
  svg.style.height = H + 'px';

  // ---- portrait geometry -------------------------------------------------------------------------------------
  const [cx0, cy0, cx1] = (portrait.dataset.crop ?? '0 0 1 1').split(' ').map(Number);
  const [ex, ey] = (portrait.dataset.exit ?? '0 0').split(' ').map(Number);
  const tan = (portrait.dataset.tangent ?? '1 0').split(' ').map(Number) as Pt;
  const lineW = Number(portrait.dataset.line ?? 2);
  const pb = docBox(portrait);
  const s = pb.w / (cx1 - cx0);
  const threadW = Math.min(1.5, Math.max(1.2, lineW * s));
  // thicken the artwork on small screens so its line matches the thread where the two meet
  portrait.style.setProperty('--art-stroke', Math.max(0, threadW / s - lineW).toFixed(2));
  const exit: Pt = [pb.x + (ex - cx0) * s, pb.y + (ey - cy0) * s];

  const pieces = [...portrait.querySelectorAll<SVGPathElement>('.portrait__ink > .portrait__piece, .portrait__ink > g:not(.portrait__shared) > .portrait__piece')];
  const targets: Element[][] = pieces.map((p) => [p]);
  for (const g of portrait.querySelectorAll<SVGGElement>('.portrait__shared')) {
    const inner = g.firstElementChild as SVGPathElement | null;
    targets[Number(g.dataset.a)]?.push(g);
    if (inner) targets[Number(inner.dataset.b)]?.push(inner);
  }
  const paths = pieces.map((_, i) => portrait.querySelector<SVGPathElement>(`#pm${i} path`));
  const total = paths.reduce((t, p) => t + Number(p?.dataset.l ?? 0), 0) || 1;
  portraitPx = total * s;
  let acc = 0;
  pSegs = [];
  pieces.forEach((_, i) => {
    const path = paths[i];
    if (!path) return;
    const len = Number(path.dataset.l);
    for (const el of targets[i]) {
      el.removeAttribute('mask');
      if (reduced.matches) el.removeAttribute('visibility');
      else el.setAttribute('visibility', 'hidden');
    }
    pSegs.push({ targets: targets[i], path, ref: `url(#pm${i})`, len, a: -1, b: -1, shown: reduced.matches, masked: false, c0: acc / total, c1: (acc + len) / total });
    acc += len;
  });

  // ---- the line: connector, drawing, connector, drawing ... -------------------------------------------------------
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'lines');
  g.setAttribute('fill', 'none');
  g.setAttribute('stroke', 'currentColor');
  g.setAttribute('stroke-width', threadW.toFixed(2));
  g.setAttribute('stroke-linecap', 'round');
  g.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(g);

  const cs = getComputedStyle(main);
  const lane = parseFloat(getComputedStyle(root).getPropertyValue('--lane')) || 0;
  const mainBox = main.getBoundingClientRect();
  const laneX = mainBox.right + scrollX - parseFloat(cs.paddingRight) - lane / 2;
  const maxX = width - 6;

  const stations = [...document.querySelectorAll<HTMLElement>('[data-draw]')].filter((el) => el.offsetParent);
  // text boxes, so loops can stay clear of them
  const text: Box2[] = [...document.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag')]
    .map((e) => docBox(e))
    .filter((b) => b.w && b.h)
    .map((b) => ({ x0: b.x, y0: b.y, x1: b.x + b.w, y1: b.y + b.h }));
  const clear = (b: Box2) =>
    b.x1 < width - 2 && !text.some((t) => b.x0 < t.x1 + TEXT_CLEAR && b.x1 > t.x0 - TEXT_CLEAR && b.y0 < t.y1 + TEXT_CLEAR && b.y1 > t.y0 - TEXT_CLEAR);
  // on a phone the lane's right half is the side away from the text
  const loop = { d: lane ? LOOP_D_PHONE : LOOP_D, sides: lane ? [-1] : [-1, 1], clear };
  let hintEnd = 0;
  lSegs = [];
  let cum = 0;
  const add = (pts: Pt[], h0: number, h1: number, t0: number, t1: number, first = false, final = false, name?: string, box?: Box, el?: HTMLElement) => {
    if (pts.length < 2) return;
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', dOf(pts));
    path.setAttribute('visibility', 'hidden');
    g.appendChild(path);
    const len = lenOf(pts);
    lSegs.push({ path, len, a: -1, b: -1, vis: false, full: true, el, k: -1, h0, h1: Math.max(h1, h0 + 1), t0, t1: Math.max(t1, t0 + 1), cum, first, final, name, box });
    cum += len;
  };

  let from = exit;
  let fromDir: Pt = tan;
  let outRoom = 0;
  let first = true;
  stations.forEach((el, i) => {
    const name = el.dataset.draw ?? '';
    const box = docBox(el);
    const def = DRAWINGS[name];
    const final = !!def?.final || i === stations.length - 1;
    const { at, dir } = entryOf(name, box);
    const rail = lane ? laneX : first ? box.x + box.w / 2 : from[0];

    // room for the turns: the portrait exit eases onto the rail; phones swing through the 40px clear bands
    if (first) outRoom = Math.min(150, (at[1] - from[1]) * 0.4);
    let inRoom = lane ? 40 : 0;
    // the paper plane: leave the rail through the empty band above the closer, and come in from the right
    let bandEnd = at[1];
    if (def?.enter === 'right') {
      const prevSection = el.closest('.closer')?.previousElementSibling;
      const clearTop = prevSection ? docBox(prevSection).y + docBox(prevSection).h + 24 : at[1] - 160;
      inRoom = Math.max(40, Math.min(150, at[1] - clearTop));
      bandEnd = box.y + box.h - Math.max(box.h * 1.6, 200);
    }
    let pts = connector({ from, fromDir, to: at, toDir: dir, rail, outRoom, inRoom, maxX, loop });
    if (first) {
      // the loose end hanging from the table line ends in a small knot
      const tied = knotAt(pts, (lane ? HINT_PX_PHONE : HINT_PX) - KNOT * 0.6, KNOT, 1);
      pts = tied.pts;
      hintEnd = tied.end;
      // fix 1: start moving on the first pixel of scroll; fix 2: the tail passes straight from the portrait into it
      add(pts, Math.min(from[1], HEAD_LINE * vh), bandEnd, (UNRAVEL + TAIL_LINE) * vh, bandEnd, true);
    } else add(pts, from[1], bandEnd, from[1], bandEnd);

    const drawing = placeDrawing(name, box);
    add(drawing, bandEnd, box.y + box.h, bandEnd, box.y + box.h, false, final, name, box, el);

    from = drawing[drawing.length - 1];
    fromDir = [0, 1];
    outRoom = lane ? 40 : 0;
    first = false;
  });

  hint = lSegs.length ? Math.min(0.25, hintEnd / lSegs[0].len) : 0;
  lastU = lastShare = NaN;
  lastP = lastDisc = -1;
  for (const st of stations) st.style.removeProperty('--k');
  // the footer gives the thread's real length: the portrait as drawn plus every line, at 96px to the inch
  if (threadLen) threadLen.textContent = `, ${(((portraitPx + cum) / 96) * 0.0254).toFixed(1)} m long`;
}

/** Where the scroll position puts the head of each line segment (before the intro caps it). */
function headOf(seg: LineSeg, P: number) {
  const raw = clamp01((P - seg.h0) / (seg.h1 - seg.h0));
  return seg.first ? hint + (1 - hint) * raw : raw;
}

function frame(y = scrollY) {
  if (!svg) return;
  progress(y);
  if (reduced.matches) {
    for (const p of pSegs) showPiece(p, 0, 1);
    for (const l of lSegs) {
      show(l, 0, 1);
      wash(l, 1);
    }
    disc(1);
    return;
  }
  const u = clamp01(y / (UNRAVEL * vh));
  const ramp = smoothstep((y - (maxScroll - RAMP * vh)) / (RAMP * vh));
  const P = y + (HEAD_LINE + (1 - HEAD_LINE) * ramp) * vh;
  const Q = y + TAIL_LINE * vh;

  // intro: how far along the thread the draw-in has got, in px
  const eased = introT < 0.5 ? 2 * introT * introT : 1 - (-2 * introT + 2) ** 2 / 2;
  const hintPx = lSegs.length ? hint * lSegs[0].len : 0;
  let reach = introDone ? Infinity : eased * (portraitPx + hintPx);
  if (!introDone && introT >= 1) reach = portraitPx + Math.max(hintPx, catchPx);
  const share = reach / portraitPx;

  const shareC = Math.min(share, 1);
  if (u !== lastU || shareC !== lastShare) {
    lastU = u;
    lastShare = shareC;
    for (const p of pSegs) {
      const k = p.c1 - p.c0;
      showPiece(p, clamp01((u - p.c0) / k), clamp01((shareC - p.c0) / k));
    }
    // the disc behind the portrait grows in over the last 45% of the draw-in and is gone once the body is half out
    disc(smoothstep((shareC - 0.55) / 0.45) * (1 - smoothstep(u / 0.3)));
  }
  const lineReach = reach - portraitPx;
  scrollReach = 0;
  for (const l of lSegs) {
    let head = headOf(l, P);
    if (head > 0) scrollReach = l.cum + head * l.len;
    if (!introDone) head = Math.min(head, clamp01((lineReach - l.cum) / l.len));
    const tail = l.final ? 0 : clamp01((Q - l.t0) / (l.t1 - l.t0));
    show(l, tail, head);
    // a drawing's wash arrives as the drawing completes and leaves before the thread does
    if (l.el) wash(l, clamp01((head - 0.55) / 0.45) * (1 - clamp01(tail / 0.35)));
  }
  if (!introDone && introT >= 1 && lineReach >= scrollReach - 0.5) introDone = true;

}

/** The station's wash, at k (0 gone, 1 there). Written only when it changes. */
function wash(l: LineSeg, k: number) {
  const q = Math.round(k * 1000) / 1000;
  if (!l.el || q === l.k) return;
  l.k = q;
  l.el.style.setProperty('--k', String(q));
}

function disc(k: number) {
  const q = Math.round(k * 1000) / 1000;
  if (q === lastDisc || !portrait) return;
  lastDisc = q;
  portrait.style.setProperty('--dk', String(q));
}

/** The nav's hairline appears once the page has scrolled; a thin ink line along it shows how far down the reader is. */
function progress(y: number) {
  if (navScrolled !== y > 2) {
    navScrolled = y > 2;
    nav?.classList.toggle('is-scrolled', navScrolled);
  }
  const p = maxScroll > 0 ? Math.round(clamp01(y / maxScroll) * 2000) / 2000 : 0;
  if (p !== lastP) {
    lastP = p;
    nav?.style.setProperty('--p', String(p));
  }
}

// ---- scheduling -------------------------------------------------------------------------------------------------
let queued = false;
const tick = (now: number) => {
  queued = false;
  if (!introDone && !reduced.matches) {
    const dt = lastTick ? Math.min(64, now - lastTick) : 16;
    lastTick = now;
    if (introT < 1) {
      introT = Math.min(1, introT + (dt * (scrollY > 4 ? INTRO_SCROLLED : 1)) / INTRO_MS);
      if (introT >= 1) catchPx = lSegs.length ? hint * lSegs[0].len : 0;
    } else {
      const gap = scrollReach - catchPx;
      if (gap > 0) catchPx += Math.min(gap, Math.max((CATCH_MIN * dt) / 1000, gap * (1 - Math.exp(-dt / CATCH_TAU))));
    }
  }
  if (perf) {
    const t0 = performance.now();
    frame();
    const ms = performance.now() - t0;
    perf.push(ms);
    if (ms > (perfWorst[0] ?? 0)) perfWorst.splice(0, 2, ms, scrollY);
  } else frame();
  if (!introDone && !reduced.matches) request();
};
const request = () => {
  if (!queued) {
    queued = true;
    requestAnimationFrame(tick);
  }
};

let resizeTimer = 0;
const rebuild = () => {
  build();
  frame();
};
const rebuildSoon = () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(rebuild, 120);
};

function start() {
  if (reduced.matches || late || scrollY > 4 || location.hash) introDone = true;
  build();
  frame();
  portrait?.classList.add('is-live');
  request();

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', () => {
    // a height-only change on a phone is its toolbar sliding; the stable vh does not move, so only the end ramp needs it
    if (root.clientWidth === width && Math.abs(stableVh() - vh) < 1) {
      maxScroll = Math.max(0, root.scrollHeight - innerHeight);
      request();
    } else rebuildSoon();
  });
  if (main && 'ResizeObserver' in window) {
    let last = main.offsetHeight;
    new ResizeObserver(() => {
      if (main.offsetHeight !== last) {
        last = main.offsetHeight;
        rebuildSoon();
      }
    }).observe(main);
  }
  document.fonts?.ready.then(rebuild);
  reduced.addEventListener?.('change', () => {
    introDone = true;
    rebuild();
  });
}

start();
