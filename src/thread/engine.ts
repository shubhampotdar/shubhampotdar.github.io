// The thread engine.
//
// One thread: the portrait (drawn through a mask of its traced strokes), then for every station a connector and a
// drawing, ending at the paper plane. Every segment owns a vertical band of the document. Two horizontal lines ride
// the viewport: the head line draws a segment as it sweeps down through its band, the tail line pulls it back out.
// Scroll position places the thread (the portrait's draw-in on load is the one exception), so the whole thing reverses
// exactly.
//
// v2 adds life (PLAN-v2.md section 4). Time may add a short answer to something the reader did: the free runs bow when
// the page scrolls, the loose end swings, each drawing answers a hover or a tap once, and while the reader reads, the
// thread plays a little on its own (a run in view twitches now and then). Every answer decays back to exactly where scroll put the thread. One requestAnimationFrame loop serves all of
// it, and once everything is at rest it requests nothing.

import { DRAWINGS } from './drawings';
import { clamp01, lenOf, smoothstep, type Pt } from './kit';
import { MODES, PLUCK_END, pluck, pluckAt, spring, xAt, type Run, type Spring } from './life';
import { entryOf, placeDrawing, placeMoving, type Box } from './place';
import { connector, flight, knotAt, type Box2 } from './route';
import { foldUnit, HEADING_DEG, riderPts, SIGN_W } from './signature';

const HEAD_LINE = 0.72; // the thread's tip rides this far down the viewport
const TAIL_LINE = 0.1; // whatever rises above this line is pulled back out
const UNRAVEL = 0.62; // viewport heights of scroll that pull the whole portrait out
const RAMP = 0.6; // over the last RAMP viewport heights of scroll the head line slides to the bottom edge
const SIGN_SCROLL = 300; // px: the signature mid-page is written over at most this much scroll (0.34 vh on short screens)
const SIGN_LEAD = 0.08; // the name is finished once the head line is this far (vh) below its slot: slot bottom at 64%
const INTRO_MS = 2800; // the portrait draws itself once on load
const REDRAW_MS = 1900; // and again, a little quicker, when it is clicked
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

// life (PLAN-v2.md section 4)
const SWAY_GAIN = 0.018; // px of bow per px/s of scroll
const SWAY_Z = 0.25; // the bow's damping ratio: it swings through and back a couple of times before it settles
const AMP_MAX = 13; // px: the most a run may move sideways
const AMP_GAP = 6; // px: kept between a run at full stretch and the nearest text
const AMP_MIN = 3; // px: a run with less room than this does not move at all
const PEND_W = 5; // rad/s: the loose end's swing (a period of about 1.3s)
const PEND_Z = 0.3; // settled in about 3s
const PEND_FADE = 60; // px of scroll over which the swing fades out
// play: while the reader reads, every PLAY_GAP (plus up to PLAY_JITTER) ms one free run in view twitches as if flicked
// (at the top of the page, the loose end swings instead), for PLAY_FOR ms after the reader last did anything
const PLAY_GAP = 1800;
const PLAY_JITTER = 2800;
const PLAY_FOR = 30000;
// The safety valve: if the clock has run this long since the reader last did anything (scrolled, moved or pressed a
// pointer, plucked, set off a reaction) and the draw-in is over, everything goes back to rest and the clock stops. In
// normal use nothing lasts half this long; it is there so that "nothing loops forever" does not rest on finding every bug.
const VALVE_MS = 4000;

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
  rest: Pt[]; // where scroll puts it
  restD: string;
  restLen: number;
  bent: boolean; // its path is not restD right now
  run?: Run; // connectors: the free run that can sway
  strs?: string[]; // its points as path commands, to rewrite a bent connector quickly
  still?: string; // a drawing whose end alone moves as it answers: its rest shape up to where that end begins
  fly?: boolean; // v3: the flight connector, whose head carries the paper plane
  bx?: Float64Array; // the flight connector's x per point while it is bent (so the plane rides the line it is on)
  ymax?: Float64Array; // connectors: the lowest y reached up to each point, and the arc length there, so the tail line
  sy?: Float64Array; // pulls out exactly what has risen above it (v3: the long turn into the mid-page signature)
}

// v3, the flight (PLAN-v3.md section 6): the plane leaves the signature and rides the head of the next connector.
interface Flight {
  seg: LineSeg; // the flight connector
  sig: LineSeg; // the signature
  cutD: string; // the signature up to the fold, without its plane
  rider: SVGPathElement; // the plane, in its own frame, placed by one transform per frame
  sAt: Float64Array; // arc length at each rest point of the connector
  cw: Float64Array; // the "cost" of the connector up to each point: its length plus FLY_TURN per degree it turns, so
  // the plane slows through the arch and the loop and makes up the time on the straight dive and the rail
  kb: number; // the parked plane's scale
  lane: boolean;
  flying: boolean;
  tf: string; // the transform last written
  loop: boolean; // whether the route has its loop-the-loop
}
const FLY_LAND = 80; // px: over the connector's last stretch the plane shrinks into the next drawing's first stroke
const FLY_WASH = 60; // px: the parked plane's wash fades out over the flight's first stretch
const FLY_LOOK = 10; // px: the plane points along the line from this far behind it to this far ahead
const FLY_PARK = 0.06; // vh of scroll the finished signature rests, plane parked, before it takes off
const FLY_TURN = 10; // px of scroll-cost per degree of turn (see Flight.cw)
let fl: Flight | null = null;

let pSegs: PortraitSeg[] = [];
let lSegs: LineSeg[] = [];
let vh = innerHeight;
let maxScroll = 0;
let portraitPx = 1; // portrait length in screen px, for the intro
let hint = 0; // loose end, as a fraction of the first connector
let width = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// intro state
let introT = 0; // 0..1 over introMs
let introMs = INTRO_MS;
let catchPx = 0; // after the draw-in: how far along the line the thread has caught up, px
let scrollReach = 0; // how far along the line the scroll position says the head should be, px
let introDone = false;
let lastTick = 0;
let lastU = NaN; // the portrait only needs work when its head or tail has moved
let lastShare = NaN;
let navScrolled = false;
let lastP = -1; // scroll progress written to the nav
let lastDisc = -1; // the portrait's disc, written to the portrait
let again = false; // the portrait can be clicked to draw it again
const threadLen = document.querySelector<HTMLElement>('.thread-len');

// life state
let simT = 0; // ms: the engine's own clock, which only runs while something is live
let live = false; // something is still moving
let vel = 0; // smoothed scroll velocity, px/s
let lastY = 0;
const pend: Spring = { x: 0, v: 0 }; // the loose end's swing, radians
let lean: Float64Array = new Float64Array(0); // per point of the first connector: px sideways per radian of swing
let leanMax = 0; // px per radian at the knot
let swingMax = 0; // rad: the most it may swing before it would come near text
let looseN = 0; // points of the first connector that make up the loose end at the top of the page
let stressK = 0; // test hook: every run and the loose end at full stretch (+1 or -1)
let frozen = false; // test hook: the clock only moves when advance() is called (for film strips)
// the drawing answering the reader, one at a time; `part`: the path that draws the end of one whose end alone moves
let act: { seg: LineSeg; t0: number; ms: number; part?: SVGPathElement } | null = null;
const coef = new Float64Array(MODES);
let lastStim = 0; // simT of the reader's last stimulus
let valves = 0; // how often the safety valve has had to stop the clock
let jammed = false; // test hook: everything claims to be moving, forever, until the valve lets go
const stim = () => {
  lastStim = simT;
};

// With ?perf in the URL, the time each frame's script takes is recorded (scripts/check.mjs reads it).
const perf: number[] | null = location.search.includes('perf') ? [] : null;
const perfWorst: number[] = []; // [ms, scrollY] of the slowest frame

// A small window into the engine, for the acceptance checks in scripts/check.mjs and the film strips (scripts/film.mjs).
(window as unknown as { __thread: unknown }).__thread = {
  segments: () => lSegs.map((l) => ({ name: l.name ?? null, box: l.box ?? null, a: l.a, b: l.b, len: l.len, fly: !!l.fly })),
  /** v3: the plane in flight: whether it shows, its transform, and its box on screen */
  rider: () => {
    if (!fl) return null;
    const r = fl.rider.getBoundingClientRect();
    return { loop: fl.loop, shown: fl.rider.getAttribute('visibility') !== 'hidden', transform: fl.rider.getAttribute('transform'), box: { x: r.left, y: r.top, w: r.width, h: r.height }, flying: fl.flying };
  },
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
  /** Is anything moving, or a frame requested? */
  active: () => queued || live || !introDone,
  /** What is keeping it awake, if anything (for the checks' error messages). */
  state: () => ({
    queued,
    live,
    introDone,
    frozen,
    vel,
    scrollY,
    lastY,
    act: act?.seg.name ?? null,
    pend: [pend.x, pend.v],
    bows: lSegs.filter((l) => l.run && (l.run.bow.x || l.run.bow.v)).length,
    sinceStim: simT - lastStim,
    valves,
    jammed,
    plucks: lSegs.reduce((n, l) => n + (l.run?.plucks.length ?? 0), 0),
  }),
  /** Every run and the loose end at their largest displacement, one way (1) or the other (-1); 0 to let go. */
  stress: (k: number) => {
    stressK = k;
    frame();
  },
  react: (name: string) => react(name),
  /** Play on (the default) or off: the checks that need a still page switch it off before the page loads. */
  play: (on: boolean) => {
    playing = on;
    clearTimeout(playTimer);
    playTimer = 0;
    if (on) input();
  },
  /** The free runs: where they are and how far each may move. */
  runs: () => lSegs.filter((l) => l.run).map((l) => ({ y0: l.run!.y0, y1: l.run!.y1, x: xAt(l.run!, (l.run!.y0 + l.run!.y1) / 2), amp: l.run!.amp, f1: l.run!.f1 })),
  /** Pluck the run at document height y, h px (signed). */
  pluck: (y: number, h: number) => {
    if (reduced.matches) return false;
    const r = lSegs.find((l) => l.run && l.run.amp && y > l.run.y0 && y < l.run.y1)?.run;
    if (r) pluckRun(r, y, h);
    return !!r;
  },
  swing: (v: number) => {
    if (reduced.matches) return;
    stim();
    pend.v += v;
    request();
  },
  /** The safety valve's test: bow every run halfway and keep claiming to move, as a stuck clock would. */
  jam: () => {
    if (reduced.matches) return false;
    jammed = true;
    for (const l of lSegs) if (l.run?.amp) l.run.bow.x = l.run.amp / 2;
    request();
    return true;
  },
  /** Film strips: stop the clock, then move it on by hand. */
  freeze: (on: boolean) => {
    frozen = on;
    lastTick = 0;
    if (!on) request();
  },
  advance: (ms: number) => {
    for (let t = 0; t < ms; t += 16) advance(Math.min(16, ms - t));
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

// a tenth of a pixel is plenty, and rounding is quicker than toFixed (a reacting drawing writes 1000-odd points a frame)
const cmd = (i: number, x: number, y: number) => (i ? 'L' : 'M') + Math.round(x * 10) / 10 + ' ' + Math.round(y * 10) / 10;
function dOf(pts: Pt[]) {
  let d = '';
  for (let i = 0; i < pts.length; i++) d += cmd(i, pts[i][0], pts[i][1]);
  return d;
}

const docBox = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
};

/** A stable viewport height: the small viewport, so mobile toolbars appearing and hiding never move the lines. */
function stableVh(unit = 'svh') {
  const probe = document.createElement('div');
  probe.style.cssText = `position:absolute;top:0;left:0;width:0;height:100${unit};visibility:hidden;pointer-events:none`;
  document.body.appendChild(probe);
  const h = probe.offsetHeight || innerHeight;
  probe.remove();
  return h;
}

/** How far a run of points may move sideways before it comes within AMP_GAP of text or the edge of the page (0: not at all). */
function roomOf(pts: Pt[], i0: number, i1: number, boxes: Box2[]) {
  let gap = AMP_MAX + AMP_GAP;
  for (let i = i0; i <= i1; i++) {
    const [x, y] = pts[i];
    gap = Math.min(gap, width - x);
    for (const b of boxes) {
      if (y < b.y0 - 6 || y > b.y1 + 6) continue;
      gap = Math.min(gap, x >= b.x1 ? x - b.x1 : x <= b.x0 ? b.x0 - x : 0);
    }
  }
  const amp = Math.min(AMP_MAX, gap - AMP_GAP);
  return amp < AMP_MIN ? 0 : amp;
}

/** The free run of a connector: the points between y0 and y1 (the part that sways), or nothing if it is too short. */
function runOf(pts: Pt[], y0: number, y1: number, boxes: Box2[]): Run | undefined {
  if (y1 - y0 < 60) return undefined;
  let i0 = pts.findIndex((p) => p[1] >= y0 - 0.01);
  if (i0 < 0) return undefined;
  let i1 = i0;
  while (i1 + 1 < pts.length && pts[i1 + 1][1] <= y1 + 0.01) i1++;
  if (i1 - i0 < 4) return undefined;
  i0 = Math.max(i0, 1);
  const n = i1 - i0 + 1;
  const su = new Float64Array(n);
  const cu = new Float64Array(n);
  const ys: number[] = [];
  const xs: number[] = [];
  for (let j = 0; j < n; j++) {
    const [x, y] = pts[i0 + j];
    const u = clamp01((y - y0) / (y1 - y0));
    su[j] = Math.sin(Math.PI * u);
    cu[j] = Math.cos(Math.PI * u);
    if (!ys.length || y > ys[ys.length - 1]) {
      ys.push(y);
      xs.push(x);
    }
  }
  const L = y1 - y0;
  return { i0, i1, y0, y1, su, cu, amp: roomOf(pts, i0, i1, boxes), f1: Math.min(4.5, Math.max(1.6, 1400 / L)), bow: { x: 0, v: 0 }, plucks: [], ys, xs };
}

function build() {
  if (!svg || !portrait || !main) return;
  svg.replaceChildren();
  fl = null;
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
  // text boxes, so loops (and later, how far each run may sway) can stay clear of them; the label is placed below
  const text: Box2[] = [...document.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag')]
    .map((e) => docBox(e))
    .filter((b) => b.w && b.h)
    .map((b) => ({ x0: b.x, y0: b.y, x1: b.x + b.w, y1: b.y + b.h }));
  const clear = (b: Box2) =>
    b.x1 < width - 2 && !text.some((t) => b.x0 < t.x1 + TEXT_CLEAR && b.x1 > t.x0 - TEXT_CLEAR && b.y0 < t.y1 + TEXT_CLEAR && b.y1 > t.y0 - TEXT_CLEAR);
  // on a phone the lane's right half is the side away from the text
  const loop = { d: lane ? LOOP_D_PHONE : LOOP_D, sides: lane ? [-1] : [-1, 1], clear };
  let hintEnd = 0;
  let sig: { F: Pt; Rin: number; slotBottom: number; drawEnd: number; cutD: string; seg: LineSeg; kb: number } | null = null;
  lSegs = [];
  let cum = 0;
  const spans: { l: LineSeg; y0: number; y1: number }[] = [];
  const add = (pts: Pt[], h0: number, h1: number, t0: number, t1: number, first = false, final = false, name?: string, box?: Box, el?: HTMLElement) => {
    if (pts.length < 2) return null;
    const path = document.createElementNS(NS, 'path');
    const d = dOf(pts);
    path.setAttribute('d', d);
    path.setAttribute('visibility', 'hidden');
    g.appendChild(path);
    const len = lenOf(pts);
    const l: LineSeg = { path, len, a: -1, b: -1, vis: false, full: true, el, k: -1, h0, h1: Math.max(h1, h0 + 1), t0, t1: Math.max(t1, t0 + 1), cum, first, final, name, box, rest: pts, restD: d, restLen: len, bent: false };
    lSegs.push(l);
    cum += len;
    return l;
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
    // the signature: leave the rail below whatever sits above the slot, and come in from the right as the underline
    let bandEnd = at[1];
    let drawEnd = box.y + box.h;
    if (def?.enter === 'right') {
      const above = el.previousElementSibling ?? el.closest('.closer')?.previousElementSibling;
      const clearTop = above ? docBox(above).y + docBox(above).h + 24 : at[1] - 160;
      inRoom = Math.max(40, Math.min(150, at[1] - clearTop));
      // v3: mid-page, it is written while its own slot is on screen: begun as the slot comes up, finished when the
      // slot's foot is at 64% of the screen, with "Let's talk." in view above it (PLAN-v3.md section 5.2)
      const S = Math.min(SIGN_SCROLL, 0.34 * vh);
      drawEnd = box.y + box.h + SIGN_LEAD * vh;
      bandEnd = Math.max(from[1] + 40, drawEnd - S);
    }
    // v3: after the signature, the thread leaves from the plane's fold and flies (route.ts, flight)
    const c = sig
      ? flight({ F: sig.F, heading: (HEADING_DEG * Math.PI) / 180, Rin: sig.Rin, slotBottom: sig.slotBottom, to: at, toDir: dir, lane, laneX, maxX, clear })
      : connector({ from, fromDir, to: at, toDir: dir, rail, outRoom, inRoom, maxX, loop });
    let pts = c.pts;
    let l: LineSeg | null;
    if (sig) {
      l = add(pts, sig.drawEnd + FLY_PARK * vh, bandEnd, sig.F[1], bandEnd);
      if (l) {
        l.fly = true;
        const sAt = new Float64Array(pts.length);
        const cw = new Float64Array(pts.length);
        let dir = NaN;
        for (let i = 1; i < pts.length; i++) {
          const dx = pts[i][0] - pts[i - 1][0];
          const dy = pts[i][1] - pts[i - 1][1];
          const ds = Math.hypot(dx, dy);
          sAt[i] = sAt[i - 1] + ds;
          let turn = 0;
          if (ds > 1e-6) {
            const a = (Math.atan2(dy, dx) * 180) / Math.PI;
            if (!Number.isNaN(dir)) {
              turn = Math.abs(a - dir) % 360;
              if (turn > 180) turn = 360 - turn;
            }
            dir = a;
          }
          cw[i] = cw[i - 1] + ds + FLY_TURN * turn;
        }
        const rider = document.createElementNS(NS, 'path');
        rider.setAttribute('class', 'rider');
        rider.setAttribute('d', dOf(riderPts()));
        rider.setAttribute('vector-effect', 'non-scaling-stroke');
        rider.setAttribute('visibility', 'hidden');
        g.appendChild(rider);
        fl = { seg: l, sig: sig.seg, cutD: sig.cutD, rider, sAt, cw, kb: sig.kb, lane: !!lane, flying: false, tf: '', loop: 'loop' in c && c.loop === true };
      }
      sig = null;
    } else if (first) {
      // the loose end hanging from the table line ends in a small knot
      const tied = knotAt(pts, (lane ? HINT_PX_PHONE : HINT_PX) - KNOT * 0.6, KNOT, 1);
      pts = tied.pts;
      hintEnd = tied.end;
      // fix 1: start moving on the first pixel of scroll; fix 2: the tail passes straight from the portrait into it
      l = add(pts, Math.min(from[1], HEAD_LINE * vh), bandEnd, (UNRAVEL + TAIL_LINE) * vh, bandEnd, true);
    } else l = add(pts, from[1], bandEnd, from[1], bandEnd);
    if (l) spans.push({ l, y0: c.y0, y1: c.y1 });
    if (l && !l.first) {
      const ym = new Float64Array(pts.length);
      const sy = new Float64Array(pts.length);
      for (let j = 0; j < pts.length; j++) {
        ym[j] = j ? Math.max(ym[j - 1], pts[j][1]) : pts[j][1];
        sy[j] = j ? sy[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]) : 0;
      }
      l.ymax = ym;
      l.sy = sy;
    }

    const drawing = placeDrawing(name, box);
    // (the signature is written before its slot reaches the head line, but, like every drawing, it is pulled out only
    // as its own slot passes the tail line)
    const sigTail = def?.enter === 'right';
    const dl = add(drawing, bandEnd, drawEnd, sigTail ? box.y : bandEnd, sigTail ? box.y + box.h : drawEnd, false, final, name, box, el);
    // v3: the signature hands its plane to the flight: where the thread reaches the fold, and the name cut there
    if (def?.enter === 'right' && dl && !final) {
      const [fu, fv] = foldUnit();
      const fx = box.x + fu * box.w;
      const fy = box.y + fv * box.h;
      let k = -1;
      let best = Infinity;
      for (let j = 0; j < drawing.length; j++) {
        const dd = Math.hypot(drawing[j][0] - fx, drawing[j][1] - fy);
        if (dd < 2) {
          k = j;
          break;
        }
        if (dd < best) [best, k] = [dd, j];
      }
      sig = { F: drawing[k], Rin: rail, slotBottom: box.y + box.h, drawEnd, cutD: dOf(drawing.slice(0, k + 1)), seg: dl, kb: box.w / SIGN_W };
    }

    from = drawing[drawing.length - 1];
    fromDir = [0, 1];
    outRoom = lane ? 40 : 0;
    first = false;
  });

  hint = lSegs.length ? Math.min(0.25, hintEnd / lSegs[0].len) : 0;

  // ---- the loose end, and how it swings ---------------------------------------------------------------------------
  const head = lSegs[0];
  lean = new Float64Array(0);
  leanMax = swingMax = 0;
  looseN = 0;
  if (head) {
    const pts = head.rest;
    const sAt: number[] = [0];
    for (let i = 1; i < pts.length; i++) sAt.push(sAt[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    while (looseN < pts.length && sAt[looseN] <= hintEnd) looseN++;
    // a pendulum hanging from the table line: each point moves sideways by its drop below the pivot, fading out a little
    // way past the knot (where the thread is still hidden at the top of the page), and gone before the free run begins,
    // so the swing and the run's own bow never add up
    const sp = spans.find((x) => x.l === head);
    const runAt = sp ? pts.findIndex((p) => p[1] >= sp.y0 - 0.01) : -1;
    const reach = Math.min(hintEnd + 160, runAt > 0 ? sAt[runAt] - 4 : Infinity);
    const fade = Math.max(10, reach - hintEnd - 20);
    const n = sAt.findIndex((s) => s > reach);
    lean = new Float64Array(n < 0 ? pts.length : n);
    for (let i = 0; i < lean.length; i++) {
      lean[i] = (pts[i][1] - pts[0][1]) * smoothstep(sAt[i] / 30) * (1 - smoothstep((sAt[i] - hintEnd - 20) / fade));
      if (i < looseN) leanMax = Math.max(leanMax, Math.abs(lean[i]));
    }
    // the most it may swing: clear of any text by AMP_GAP, and inside the page
    swingMax = 0.25;
    for (let i = 0; i < lean.length; i++) {
      const k = Math.abs(lean[i]);
      if (k < 1) continue;
      const [x, y] = pts[i];
      swingMax = Math.min(swingMax, (width - 2 - x) / k);
      for (const b of text) {
        if (y < b.y0 - 6 || y > b.y1 + 6) continue;
        const gap = x >= b.x1 ? x - b.x1 : x <= b.x0 ? b.x0 - x : 0;
        swingMax = Math.min(swingMax, Math.max(0, gap - AMP_GAP) / k);
      }
    }
  }
  // the free runs, and how far each may sway
  for (const sp of spans) sp.l.run = runOf(sp.l.rest, sp.y0, sp.y1, text);
  // the plane is wider than the line it rides: its run sways only as far as keeps the plane clear of text too
  const fb = fl as Flight | null; // (set inside the stations loop, which TypeScript cannot follow)
  if (fb?.seg.run) {
    const r = fb.seg.run;
    const half = 19 * fb.kb * (fb.lane ? 0.8 : 1);
    r.amp = r.amp - half < AMP_MIN ? 0 : r.amp - half;
  }

  lastU = lastShare = NaN;
  lastP = lastDisc = -1;
  act = null;
  pend.x = pend.v = 0;
  for (const st of stations) {
    st.style.removeProperty('--k');
    st.style.removeProperty('--r');
  }
  // v3: once the page is idle, work out each drawing's answering pose once and throw it away, so the reader's first
  // hover runs warm code (the first, cold frame of a reaction was the slowest frame on the page). No DOM is touched.
  const warm = () => {
    for (const l of lSegs) if (l.name && l.box && !reduced.matches) dOf(DRAWINGS[l.name]?.moves ? placeMoving(l.name, l.box, 0.4, l.rest[0]) : placeDrawing(l.name, l.box, 0.4));
  };
  const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (idle) idle(warm, { timeout: 3000 });
  else setTimeout(warm, 1500);
  // the footer gives the thread's real length: the portrait as drawn plus every line, at 96px to the inch
  if (threadLen) threadLen.textContent = `, ${(((portraitPx + cum) / 96) * 0.0254).toFixed(1)} m long`;
}

/** Where the scroll position puts the head of each line segment (before the intro caps it). */
/** Where the head line is with the page scrolled to y: it slides to the bottom edge over the last RAMP of scroll. */
function headAt(y: number, max = maxScroll) {
  const ramp = smoothstep((y - (max - RAMP * vh)) / (RAMP * vh));
  return y + (HEAD_LINE + (1 - HEAD_LINE) * ramp) * vh;
}

function headOf(seg: LineSeg, P: number) {
  const raw = clamp01((P - seg.h0) / (seg.h1 - seg.h0));
  return seg.first ? hint + (1 - hint) * raw : raw;
}

function frame(y = scrollY) {
  if (!svg) return;
  progress(y);
  if (reduced.matches) {
    if (fl) park();
    for (const p of pSegs) showPiece(p, 0, 1);
    for (const l of lSegs) {
      if (l.bent) unbend(l);
      show(l, 0, 1);
      wash(l, 1);
    }
    disc(1);
    return;
  }
  const u = clamp01(y / (UNRAVEL * vh));
  const P = headAt(y);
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
    if (fl && l === fl.seg) head = flyHead(head);
    if (head > 0) scrollReach = l.cum + head * l.len;
    if (!introDone) head = Math.min(head, clamp01((lineReach - l.cum) / l.len));
    const tail = l.final ? 0 : l.ymax ? tailAt(l, Q) : clamp01((Q - l.t0) / (l.t1 - l.t0));
    if (l.run || l.first) bend(l, y); // before show: a bent run is a little longer
    show(l, tail, head);
    // a drawing's wash arrives as the drawing completes and leaves before the thread does
    if (l.el) {
      const from = DRAWINGS[l.name ?? '']?.washFrom ?? 0.55;
      const gone = fl && l === fl.sig ? 1 - smoothstep((flyHead(headOf(fl.seg, P)) * fl.seg.restLen) / FLY_WASH) : 1;
      wash(l, clamp01((head - from) / (1 - from)) * (1 - clamp01(tail / 0.35)) * gone);
    }
  }
  if (fl) fly();
  if (!introDone && introT >= 1 && lineReach >= scrollReach - 0.5) introDone = true;
  if (act) answer();
  const can = introDone && y < 40;
  if (can !== again) {
    again = can;
    portrait?.classList.toggle('is-again', can);
  }
}

/** The flight's head as a share of its length, from its share of its scroll band (spent by cost, not by length). */
function flyHead(u: number) {
  if (!fl || u <= 0 || u >= 1) return u;
  const C = fl.cw;
  const want = u * C[C.length - 1];
  let lo = 0;
  let hi = C.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (C[mid] <= want) lo = mid;
    else hi = mid;
  }
  const k = C[hi] > C[lo] ? (want - C[lo]) / (C[hi] - C[lo]) : 0;
  const A = fl.sAt;
  return (A[lo] + (A[hi] - A[lo]) * k) / A[A.length - 1];
}

/** A connector's tail at tail line Q: everything before the first point at or below Q has risen above it. */
function tailAt(l: LineSeg, Q: number) {
  const Y = l.ymax!;
  const n = Y.length;
  if (Y[0] >= Q) return 0;
  if (Y[n - 1] < Q) return 1;
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (Y[mid] >= Q) hi = mid;
    else lo = mid;
  }
  return l.sy![hi] / l.sy![n - 1];
}

/** v3: the plane rides the flight connector's head; at head 0 it is parked, and the page is exactly v2's ending. */
function fly() {
  if (!fl) return;
  const L = fl.seg;
  const s = L.b * L.restLen;
  if (!(s > 0.5) || L.a >= L.b) {
    park();
    return;
  }
  if (!fl.flying) {
    if (act?.seg === fl.sig) hush();
    fl.sig.path.setAttribute('d', fl.cutD);
    fl.rider.setAttribute('visibility', 'visible');
    fl.flying = true;
  }
  const [x, y] = ptAt(s);
  const [bxp, byp] = ptAt(Math.max(0, s - FLY_LOOK));
  const [axp, ayp] = ptAt(Math.min(L.restLen, s + FLY_LOOK));
  const a = s < 0.5 ? HEADING_DEG : (Math.atan2(ayp - byp, axp - bxp) * 180) / Math.PI;
  const k = fl.kb * (fl.lane ? 1 - 0.2 * smoothstep(s / 60) : 1) * smoothstep((L.restLen - s) / FLY_LAND);
  const tf = k < 0.01 ? '' : `translate(${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}) rotate(${Math.round(a * 10) / 10}) scale(${Math.round(k * 1000) / 1000})`;
  if (tf === fl.tf) return;
  fl.tf = tf;
  if (tf) {
    fl.rider.setAttribute('transform', tf);
    fl.rider.setAttribute('visibility', 'visible');
  } else fl.rider.setAttribute('visibility', 'hidden');
}

/** The point at arc length s along the flight connector as it is drawn right now (its run may be bowed). */
function ptAt(s: number): Pt {
  const f = fl!;
  const pts = f.seg.rest;
  const A = f.sAt;
  let lo = 0;
  let hi = A.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (A[mid] <= s) lo = mid;
    else hi = mid;
  }
  const u = A[hi] > A[lo] ? Math.min(1, Math.max(0, (s - A[lo]) / (A[hi] - A[lo]))) : 0;
  const bent = f.seg.bent && f.seg.bx;
  const x0 = bent ? f.seg.bx![lo] : pts[lo][0];
  const x1 = bent ? f.seg.bx![hi] : pts[hi][0];
  return [x0 + (x1 - x0) * u, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * u];
}

/** The plane back on the signature: the whole signature path, and no rider. */
function park() {
  if (!fl || !fl.flying) return;
  if (act?.seg !== fl.sig) fl.sig.path.setAttribute('d', fl.sig.restD);
  fl.rider.setAttribute('visibility', 'hidden');
  fl.flying = false;
  fl.tf = '';
}

/** The loose end's swing right now, radians: faded out over the first PEND_FADE px of scroll, and never too far. */
function swingNow(y: number) {
  if (!leanMax || !swingMax) return 0;
  if (stressK) return stressK * swingMax;
  const s = pend.x * (1 - smoothstep(y / PEND_FADE));
  return swingMax * Math.tanh(s / swingMax);
}

/** Bend a connector away from rest by its sway, its plucks and (the first one) the swing of the loose end; or put it back. */
function bend(l: LineSeg, y: number) {
  const r = l.run;
  const sw = l.first ? swingNow(y) : 0;
  const swing = Math.abs(sw) * leanMax > 0.02;
  let runs = false;
  if (r && r.amp) {
    if (stressK) runs = true;
    else if (l.vis && r.y1 > y - 40 && r.y0 < y + innerHeight + 40 && (r.bow.x !== 0 || r.plucks.length)) runs = true;
  }
  if (!swing && !runs) {
    if (l.bent) unbend(l);
    return;
  }
  if (runs && r && !stressK) {
    coef.fill(0);
    coef[0] = r.bow.x;
    for (const p of r.plucks) pluckAt(p, (simT - p.t0) / 1000, r.f1, coef);
  }
  const pts = l.rest;
  const strs = (l.strs ??= pts.map((p, i) => cmd(i, p[0], p[1])));
  let d = '';
  let len = 0;
  let px = 0;
  let py = 0;
  for (let i = 0; i < pts.length; i++) {
    let x = pts[i][0];
    const yy = pts[i][1];
    let moved = false;
    if (swing && i < lean.length) {
      x += sw * lean[i];
      moved = true;
    }
    if (runs && r && i >= r.i0 && i <= r.i1) {
      const j = i - r.i0;
      let D: number;
      if (stressK) D = stressK * r.amp * Math.min(1, 10 * r.su[j]);
      else {
        // sum of the modes: sin(n pi u) by the recurrence s(n+1) = 2 cos(pi u) s(n) - s(n-1)
        const c2 = 2 * r.cu[j];
        let s0 = 0;
        let s1 = r.su[j];
        D = 0;
        for (let n = 0; n < MODES; n++) {
          D += coef[n] * s1;
          const s2 = c2 * s1 - s0;
          s0 = s1;
          s1 = s2;
        }
        D = r.amp * Math.tanh(D / r.amp); // never further than its room, and softly so
      }
      x += D;
      moved = true;
    }
    d += moved ? cmd(i, x, yy) : strs[i];
    if (l.fly) (l.bx ??= new Float64Array(pts.length))[i] = x;
    if (i) len += Math.hypot(x - px, yy - py);
    px = x;
    py = yy;
  }
  l.path.setAttribute('d', d);
  l.bent = true;
  if (Math.abs(len - l.len) > 0.005) {
    l.len = len;
    l.a = -1; // the dash has to be worked out again for the new length
  }
}

function unbend(l: LineSeg) {
  l.path.setAttribute('d', l.restD);
  l.bent = false;
  if (l.len !== l.restLen) {
    l.len = l.restLen;
    l.a = -1;
  }
}

/** One drawing answering the reader: its pose at this moment, or back to rest, exactly, when it is done. */
function answer() {
  if (!act) return;
  const l = act.seg;
  const t = (simT - act.t0) / act.ms;
  if (t >= 1 || !(l.a === 0 && l.b === 1) || reduced.matches || !l.name || !l.box) {
    hush();
    return;
  }
  if (t <= 0) return;
  // only while the drawing is whole, so its dash (worked out from the rest length, which is left alone) is not in use
  if (DRAWINGS[l.name]?.moves) {
    // only its end moves (the plane, not the name): the rest stays drawn, cut where the end begins, and the end
    // alone is redrawn, on a path of its own
    const part = placeMoving(l.name, l.box, t, l.rest[0]);
    if (!act.part) {
      l.path.setAttribute('d', stillOf(l, part[0]));
      act.part = document.createElementNS(NS, 'path');
      l.path.after(act.part);
    }
    act.part.setAttribute('d', dOf(part));
  } else l.path.setAttribute('d', dOf(placeDrawing(l.name, l.box, t)));
  l.bent = true;
  // the wash answers too: up to 1.06 and back
  l.el?.style.setProperty('--r', Math.sin(Math.PI * t).toFixed(3));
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

/** Scroll-linked chrome: the nav's hairline appears once the page has scrolled, and a thin line along it shows how far down the reader is. */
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

// ---- life ---------------------------------------------------------------------------------------------------------
/** Move every spring, pluck and swing on by dt seconds. Returns whether anything is still moving. */
function step(dt: number) {
  if (reduced.matches) return false;
  const y = scrollY;
  const raw = dt > 0 ? (y - lastY) / dt : 0;
  lastY = y;
  vel += (raw - vel) * (1 - Math.exp(-dt / 0.09));
  if ((raw === 0 && Math.abs(vel) < 3) || !Number.isFinite(vel)) vel = 0;
  if (jammed) return true;
  // (holding the loose end still is not motion: the page only moves when the pointer does, and that is a scroll)
  let moving = vel !== 0 || !!act;
  for (const l of lSegs) {
    const r = l.run;
    if (!r || !r.amp) continue;
    const target = Math.max(-r.amp, Math.min(r.amp, -vel * SWAY_GAIN));
    if (target !== 0 || r.bow.x !== 0 || r.bow.v !== 0) {
      spring(r.bow, target, dt, 2 * Math.PI * Math.min(3, Math.max(1.7, 0.6 * r.f1 + 0.9)), SWAY_Z);
      // let go below a twentieth of a pixel (paths are drawn to a tenth)
      if (target === 0 && Math.abs(r.bow.x) < 0.05 && Math.abs(r.bow.v) < 1) r.bow.x = r.bow.v = 0;
      else moving = true;
    }
    if (r.plucks.length) {
      r.plucks = r.plucks.filter((p) => simT - p.t0 < PLUCK_END * 1000);
      if (r.plucks.length) moving = true;
    }
  }
  if (y > PEND_FADE) pend.x = pend.v = 0;
  else if (pend.x !== 0 || pend.v !== 0) {
    spring(pend, 0, dt, PEND_W, PEND_Z);
    // let go below a tenth of a pixel at the knot: settled in about 3 seconds from the swing after the draw-in
    if (Math.abs(pend.x) * leanMax < 0.1 && Math.abs(pend.v) * leanMax < 1) pend.x = pend.v = 0;
    else moving = true;
  }
  return moving;
}

/** The safety valve: every run, the loose end and any drawing that is answering go back where scroll puts them. */
function toRest() {
  jammed = false;
  vel = 0;
  lastY = scrollY;
  pend.x = pend.v = 0;
  for (const l of lSegs) {
    if (!l.run) continue;
    l.run.bow.x = l.run.bow.v = 0;
    l.run.plucks = [];
  }
  hush();
}

/** The answering drawing back exactly to its rest shape. */
function hush() {
  if (!act) return;
  const l = act.seg;
  l.path.setAttribute('d', l.restD);
  act.part?.remove();
  l.bent = false;
  l.el?.style.removeProperty('--r');
  act = null;
}

/**
 * A drawing's rest shape up to where its moving end begins (at, which lies on it), as path data. Worked out once:
 * the commands for the rest points before the nearest one are the start of restD as it stands, so it is cut from that.
 */
function stillOf(l: LineSeg, at: Pt) {
  if (l.still) return l.still;
  let k = 1;
  let best = Infinity;
  l.rest.forEach(([x, y], i) => {
    const d = (x - at[0]) ** 2 + (y - at[1]) ** 2;
    if (i && d < best) [best, k] = [d, i];
  });
  let cut = 0;
  for (let i = 0; i < k; i++) cut = l.restD.indexOf('L', cut + 1);
  return (l.still = l.restD.slice(0, cut) + cmd(1, at[0], at[1]));
}

/** Pluck a run at height y, h px (signed). */
function pluckRun(r: Run, y: number, h: number) {
  stim();
  const u0 = Math.min(0.97, Math.max(0.03, (y - r.y0) / (r.y1 - r.y0)));
  const hh = Math.sign(h) * Math.min(Math.abs(h), r.amp);
  r.plucks.push(pluck(u0, hh, simT));
  if (r.plucks.length > 4) r.plucks.shift();
  request();
}

// ---- play -----------------------------------------------------------------------------------------------------------
let playing = (window as unknown as { __threadPlay?: boolean }).__threadPlay !== false;
let playTimer = 0;
let lastInput = 0; // performance.now() of the reader's last scroll or pointer

/** The reader did something: the thread plays on for another PLAY_FOR ms. */
function input() {
  lastInput = performance.now();
  if (playing && !playTimer && !reduced.matches) playTimer = window.setTimeout(play, PLAY_GAP + Math.random() * PLAY_JITTER);
}

/** One small movement of the thread's own, when nothing else is moving and part of it is in view. */
function play() {
  playTimer = 0;
  if (!playing || reduced.matches || performance.now() - lastInput > PLAY_FOR) return;
  if (!document.hidden && introDone && !live) {
    const top = scrollY + 40;
    const bottom = scrollY + innerHeight - 40;
    const runs = runsInView().filter((l) => Math.min(l.run!.y1, bottom) - Math.max(l.run!.y0, top) > 80);
    const side = Math.random() < 0.5 ? -1 : 1;
    if (runs.length) {
      const r = runs[Math.floor(Math.random() * runs.length)].run!;
      const y0 = Math.max(r.y0, top);
      const y1 = Math.min(r.y1, bottom);
      pluckRun(r, y0 + (y1 - y0) * (0.3 + 0.4 * Math.random()), side * r.amp * (0.5 + 0.3 * Math.random()));
    } else if (scrollY < PEND_FADE && leanMax) {
      stim();
      pend.v += side * (0.5 + 0.4 * Math.random());
      request();
    }
  }
  playTimer = window.setTimeout(play, PLAY_GAP + Math.random() * PLAY_JITTER);
}

/** A drawing answers the reader, if it is completely drawn and nothing else is answering. */
function react(name: string) {
  if (reduced.matches || act) return false;
  if (name === 'plane' && fl?.flying) return false; // the dart only while the plane is parked
  const l = lSegs.find((s) => s.name === name);
  if (!l || !(l.a === 0 && l.b === 1) || !l.box) return false;
  stim();
  act = { seg: l, t0: simT, ms: DRAWINGS[name]?.ms ?? 800 };
  request();
  return true;
}

// ---- the reader's pointer -----------------------------------------------------------------------------------------
let hovered: string | null = null;
let tap: { x: number; y: number; t: number } | null = null;

const runsInView = () => lSegs.filter((l) => l.run && l.run.amp && l.vis && l.run.y1 > scrollY && l.run.y0 < scrollY + innerHeight);

const stationAt = (x: number, y: number) =>
  lSegs.find((l) => l.box && x >= l.box.x && x <= l.box.x + l.box.w && y >= l.box.y && y <= l.box.y + l.box.h)?.name ?? null;

function onMove(e: PointerEvent) {
  input();
  if (reduced.matches) return;
  stim();
  if (e.pointerType === 'touch') return;
  // hover: a drawing answers when the pointer arrives on it
  const name = stationAt(e.clientX + scrollX, e.clientY + scrollY);
  if (name !== hovered) {
    hovered = name;
    if (name) react(name);
  }
}

function onDown(e: PointerEvent) {
  input();
  if (reduced.matches) return;
  stim();
  if (e.pointerType === 'touch') tap = { x: e.clientX, y: e.clientY, t: e.timeStamp };
}

function onUp(e: PointerEvent) {
  stim();
  // a tap on a drawing (touch has no hover) makes it answer
  if (e.pointerType === 'touch' && tap && e.type === 'pointerup') {
    if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10 && e.timeStamp - tap.t < 500) {
      const name = stationAt(e.clientX + scrollX, e.clientY + scrollY);
      if (name) react(name);
    }
  }
  tap = null;
}

// ---- scheduling -------------------------------------------------------------------------------------------------
let queued = false;
const tick = (now: number) => {
  queued = false;
  if (frozen) return;
  // two callbacks can share a timestamp: never step the clock by nothing (a zero step would make the velocity NaN)
  const dt = lastTick && now > lastTick ? Math.min(64, now - lastTick) : 16;
  lastTick = now;
  advance(dt);
};
/** Move the clock on by dt ms: the intro, every spring, then draw. Keeps the loop going only while something is live. */
function advance(dt: number) {
  const t0 = perf ? performance.now() : 0;
  simT += dt;
  if (!introDone && !reduced.matches) {
    if (introT < 1) {
      introT = Math.min(1, introT + (dt * (scrollY > 4 ? INTRO_SCROLLED : 1)) / introMs);
      if (introT >= 1) {
        catchPx = lSegs.length ? hint * lSegs[0].len : 0;
        // the loose end, just drawn, gives one soft swing
        if (scrollY < PEND_FADE && leanMax) pend.v += (6 / leanMax) * PEND_W * 1.5;
      }
    } else {
      const gap = scrollReach - catchPx;
      if (gap > 0) catchPx += Math.min(gap, Math.max((CATCH_MIN * dt) / 1000, gap * (1 - Math.exp(-dt / CATCH_TAU))));
    }
  }
  if (!introDone) stim(); // the draw-in and its catch-up are the page's own doing, and never stuck
  live = step(dt / 1000);
  if (live && simT - lastStim > VALVE_MS) {
    toRest();
    live = false;
    valves++;
  }
  frame();
  if (perf) {
    const ms = performance.now() - t0;
    perf.push(ms);
    if (ms > (perfWorst[0] ?? 0)) perfWorst.splice(0, 2, ms, scrollY);
  }
  if (frozen) return;
  if (live || (!introDone && !reduced.matches)) request();
  else lastTick = 0;
}
const request = () => {
  if (!queued && !frozen) {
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
  lastY = scrollY;
  build();
  frame();
  portrait?.classList.add('is-live');
  request();

  addEventListener(
    'scroll',
    () => {
      stim();
      input();
      request();
    },
    { passive: true },
  );
  input();
  addEventListener('resize', () => {
    // a height-only change on a phone is its toolbar sliding; the stable vh does not move, so only the end ramp needs it
    if (root.clientWidth === width && Math.abs(stableVh() - vh) < 1) {
      maxScroll = Math.max(0, root.scrollHeight - innerHeight);
      request();
    } else rebuildSoon();
  });
  if (main && 'ResizeObserver' in window) {
    let lastH = main.offsetHeight;
    new ResizeObserver(() => {
      if (main.offsetHeight !== lastH) {
        lastH = main.offsetHeight;
        rebuildSoon();
      }
    }).observe(main);
  }
  document.fonts?.ready.then(rebuild);
  reduced.addEventListener?.('change', () => {
    introDone = true;
    rebuild();
  });

  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onDown);
  addEventListener('pointerup', onUp, { passive: true });
  addEventListener('pointercancel', onUp, { passive: true });

  // at the top of the page, a click or tap on the finished portrait draws it again
  portrait?.addEventListener('click', () => {
    if (reduced.matches || !again || !pSegs.every((p) => p.a === 0 && p.b === 1)) return;
    introT = 0;
    introMs = REDRAW_MS;
    introDone = false;
    catchPx = 0;
    pend.x = pend.v = 0;
    request();
  });
  // "Email me" sends the paper plane on its dart (the link still opens)
  document.querySelector('.closer .btn--primary')?.addEventListener('click', () => react('plane'));
}

start();
