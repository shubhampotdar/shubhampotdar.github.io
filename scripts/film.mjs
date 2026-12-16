// Film strips of the thread's motion (PLAN-v2.md section 8, "by eye"): the clock is frozen and stepped by hand
// (__thread.freeze / advance), so every frame is exactly where it says it is in time.
//   node scripts/film.mjs [url=http://localhost:4331/] [out=checks/v2/film] [w=1440] [names...]
// names: sway, pluck, swing, sign, coin, table, laptop, padlock, globe, trophy, blocks, cup, cap, plane (default: all)
// sign is the one strip in scroll rather than time: the closer being written as the reader reaches the end.
// Writes <out>-<w>-<name>.png: frames left to right, top to bottom, each labelled with its time.
setTimeout(() => {
  console.log('film.mjs: timeout');
  process.exit(2);
}, 600000).unref();
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';

const [url = 'http://localhost:4331/', out = 'checks/v2/film', wArg = '1440', ...picked] = process.argv.slice(2);
const W = Number(wArg);
const H = W < 640 ? 812 : 900;
const REACTIONS = ['coin', 'table', 'laptop', 'padlock', 'globe', 'trophy', 'blocks', 'cup', 'cap', 'plane', 'doc', 'chart', 'reel', 'flow', 'mic'];
const names = picked.length ? picked : ['sway', 'pluck', 'swing', 'sign', ...REACTIONS];
mkdirSync(dirname(out), { recursive: true });
const tmp = `${out}-frames`;
mkdirSync(tmp, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: W < 640, hasTouch: W < 640 });
await ctx.addInitScript(() => (window.__threadPlay = false)); // a still thread: no play
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => window.__thread?.introDone(), null, { timeout: 15000 });
await page.waitForTimeout(400);

const settle = async () => {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForFunction(() => !window.__thread.active(), null, { timeout: 15000 });
};
/** Scroll in steps (the thread catches up as a reader's would) and wait until everything is still. */
const goTo = async (y) => {
  const from = await page.evaluate(() => scrollY);
  const n = Math.max(1, Math.ceil(Math.abs(y - from) / 200));
  for (let i = 1; i <= n; i++) {
    await page.evaluate((yy) => scrollTo(0, yy), from + ((y - from) * i) / n);
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(200);
  await settle();
};

/** The thread's paths right now, as point lists (the portrait is not in them). */
const lines = () =>
  page.evaluate(() => [...document.querySelectorAll('#thread .lines path:not(.rider)')].map((q) => (q.getAttribute('d').match(/[ML][^ML]+/g) ?? []).map((c) => c.slice(1).split(' ').map(Number))));
/** The furthest any point of the thread is from where it rests, px (from the nearest rest point, where a drawing resamples). */
const offset = (now, rest) => {
  let m = 0;
  now.forEach((pts, i) => {
    // while the plane answers, its moving end is drawn on a path of its own, after the last one
    const r = rest[i] ?? rest[rest.length - 1];
    if (!r) return;
    if (r.length === pts.length) {
      for (let k = 0; k < pts.length; k++) m = Math.max(m, Math.hypot(pts[k][0] - r[k][0], pts[k][1] - r[k][1]));
      return;
    }
    for (const p of pts) {
      let d = Infinity;
      for (const q of r) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1]));
      m = Math.max(m, d);
    }
  });
  return m;
};

/**
 * Shoot `count` frames `step` ms apart (after `act` starts the motion), and lay them out in rows. Each caption gives the
 * frame's time and how far the thread is from rest there; with `ghost`, the rest shape is drawn faintly in red behind it.
 */
async function film(name, clipOf, step, count, act, cols = 6, ghost = false) {
  const rest = await lines();
  await page.evaluate(() => window.__thread.freeze(true));
  if (act) await act();
  const files = [];
  let clip;
  for (let i = 0; i < count; i++) {
    const f = `${tmp}/${name}-${String(i).padStart(2, '0')}.png`;
    clip = typeof clipOf === 'function' ? await clipOf() : clipOf;
    await page.screenshot({ path: f, clip });
    files.push([i * step, f, offset(await lines(), rest)]);
    await page.evaluate((ms) => window.__thread.advance(ms), step);
  }
  // the rest shape, in the last frame's crop: let everything settle with the clock still in hand
  await page.evaluate(() => window.__thread.advance(4000));
  const restPng = `${tmp}/${name}-rest.png`;
  if (ghost) await page.screenshot({ path: restPng, clip });
  await page.evaluate(() => window.__thread.freeze(false));
  await settle();
  const url = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
  const under = ghost ? `<img src="${url(restPng)}" style="position:absolute;inset:0;width:${clip.width}px;height:${clip.height}px;filter:url(#red);opacity:.5">` : '';
  const cell = (t, f, px) =>
    `<figure style="margin:0;background:#fff;position:relative;isolation:isolate">${under}<img src="${url(f)}" style="position:relative;display:block;width:${clip.width}px;height:${clip.height}px;mix-blend-mode:multiply"><figcaption style="padding:4px 6px;font:500 11px/14px system-ui;color:#666;border-top:1px solid #eee;white-space:nowrap">${t} ms<span style="color:#aaa"> · ${px.toFixed(1)}px</span></figcaption></figure>`;
  // black on white becomes red on transparent
  const red = '<svg width="0" height="0" style="position:absolute"><filter id="red"><feColorMatrix type="matrix" values="0 0 0 0 .86  0 0 0 0 .24  0 0 0 0 .16  -.333 -.333 -.333 1 0"/></filter></svg>';
  const cw = Math.max(clip.width, 76);
  const html = `<body style="margin:0;padding:12px;background:#e6e6e6">${red}<div style="font:600 13px system-ui;margin-bottom:8px">${name} · ${W}px · every ${step} ms${ghost ? ' · rest shape in red' : ''}</div><div style="display:grid;grid-template-columns:repeat(${Math.min(cols, files.length)},${cw}px);gap:8px">${files.map(([t, f, px]) => cell(t, f, px)).join('')}</div></body>`;
  const sheet = await browser.newPage({ viewport: { width: 24 + Math.min(cols, files.length) * (cw + 8), height: 400 }, deviceScaleFactor: 2 });
  await sheet.setContent(html);
  await sheet.screenshot({ path: `${out}-${W}-${name}.png`, fullPage: true });
  await sheet.close();
  console.log(`${out}-${W}-${name}.png  peak ${Math.max(...files.map((x) => x[2])).toFixed(1)}px, last ${files[files.length - 1][2].toFixed(1)}px`);
}

/** Frames at the given scroll positions (each one still), captioned with the scroll position and how much is drawn. */
async function strip(name, clipOf, ys, seg, cols = 5) {
  const files = [];
  let clip;
  for (const [i, y] of ys.entries()) {
    await goTo(y);
    const f = `${tmp}/${name}-${String(i).padStart(2, '0')}.png`;
    clip = await clipOf();
    await page.screenshot({ path: f, clip });
    const b = await page.evaluate((n) => window.__thread.segments().find((s) => s.name === n)?.b ?? 0, seg);
    files.push([Math.round(await page.evaluate(() => scrollY)), f, b]);
  }
  const url = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
  const cell = (y, f, b) =>
    `<figure style="margin:0;background:#fff"><img src="${url(f)}" style="display:block;width:${clip.width}px;height:${clip.height}px"><figcaption style="padding:4px 6px;font:500 11px/14px system-ui;color:#666;border-top:1px solid #eee;white-space:nowrap">scrollY ${y}<span style="color:#aaa"> · ${Math.round(b * 100)}% drawn</span></figcaption></figure>`;
  const n = Math.min(cols, files.length);
  const html = `<body style="margin:0;padding:12px;background:#e6e6e6"><div style="font:600 13px system-ui;margin-bottom:8px">${name} · ${W}px · by scroll position</div><div style="display:grid;grid-template-columns:repeat(${n},${clip.width}px);gap:8px">${files.map(([y, f, b]) => cell(y, f, b)).join('')}</div></body>`;
  const sheet = await browser.newPage({ viewport: { width: 24 + n * (clip.width + 8), height: 400 }, deviceScaleFactor: 2 });
  await sheet.setContent(html);
  await sheet.screenshot({ path: `${out}-${W}-${name}.png`, fullPage: true });
  await sheet.close();
  console.log(`${out}-${W}-${name}.png  ${files.length} frames, scrollY ${files[0][0]} to ${files[files.length - 1][0]}`);
}

for (const name of names) {
  if (name === 'flight') {
    // v3: twelve frames by scroll position, from the plane parked on the signature to where it lands; whole viewport
    const segs = await page.evaluate(() => window.__thread.segments());
    const fi = segs.findIndex((x) => x.fly);
    if (fi < 0) continue;
    const bAt = async (y) => {
      await page.evaluate((yy) => scrollTo(0, yy), y);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      return page.evaluate((i) => window.__thread.segments()[i].b, fi);
    };
    const si = segs.findIndex((x) => x.name === 'plane');
    await goTo(Math.max(0, segs[si].box.y - H));
    let y0 = Math.max(0, segs[si].box.y - H);
    while ((await bAt(y0)) <= 0) y0 += 8;
    let y1 = y0;
    while ((await bAt(y1)) < 1) y1 += 16;
    y0 -= 8;
    const n = 12;
    const files = [];
    for (let i = 0; i < n; i++) {
      const y = Math.round(y0 + ((y1 - y0) * i) / (n - 1));
      await goTo(y);
      const f = `${tmp}/flight-${String(i).padStart(2, '0')}.png`;
      await page.screenshot({ path: f, scale: 'css' });
      files.push([y, f, await page.evaluate((i) => window.__thread.segments()[i].b, fi)]);
    }
    const cw = W < 640 ? 260 : 420;
    const ch = Math.round((cw * H) / W);
    const url = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
    const cell = (y, f, b) => `<figure style="margin:0;background:#fff"><img src="${url(f)}" style="display:block;width:${cw}px;height:${ch}px"><figcaption style="padding:4px 6px;font:500 11px/14px system-ui;color:#666;border-top:1px solid #eee">scrollY ${y}<span style="color:#aaa"> · flight ${Math.round(b * 100)}%</span></figcaption></figure>`;
    const cols = W < 640 ? 6 : 4;
    const html = `<body style="margin:0;padding:12px;background:#e6e6e6"><div style="font:600 13px system-ui;margin-bottom:8px">flight · ${W}px · by scroll position</div><div style="display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:8px">${files.map(([y, f, b]) => cell(y, f, b)).join('')}</div></body>`;
    const sheet = await browser.newPage({ viewport: { width: 24 + cols * (cw + 8), height: 400 }, deviceScaleFactor: 2 });
    await sheet.setContent(html);
    await sheet.screenshot({ path: `${out}-${W}-flight.png`, fullPage: true });
    await sheet.close();
    console.log(`${out}-${W}-flight.png  scrollY ${y0} to ${y1}`);
    continue;
  }
  if (name === 'sign') {
    // from the first scroll position where the signature has begun to the first where it is whole, in even steps
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const drawn = async (y) => {
      await page.evaluate((yy) => scrollTo(0, yy), y);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      return page.evaluate(() => window.__thread.segments().find((s) => s.name === 'plane')?.b ?? 0);
    };
    // v3: mid-page, from a screen above the closer
    const top = await page.evaluate(() => Math.max(0, document.querySelector('#contact').getBoundingClientRect().top + scrollY - innerHeight));
    await goTo(top);
    let y0 = top;
    while (y0 < max && (await drawn(y0)) <= 0) y0 += 8;
    let y1 = y0;
    while (y1 < max && (await drawn(y1)) < 1) y1 += 8;
    const n = 10;
    const ys = Array.from({ length: n }, (_, i) => Math.round(y0 - 8 + ((y1 - y0 + 8) * i) / (n - 1)));
    const clip = async () =>
      page.evaluate(() => {
        const r = document.querySelector('[data-draw=plane]').getBoundingClientRect();
        const x = Math.max(0, r.left - 40);
        return { x, y: Math.max(0, r.top - 150), width: Math.min(innerWidth - x, r.width + (innerWidth < 640 ? 200 : 300)), height: r.height + 200 };
      });
    await strip(name, clip, ys, 'plane');
    continue;
  }

  if (REACTIONS.includes(name)) {
    const box = await page.evaluate((n) => window.__thread.segments().find((s) => s.name === n)?.box, name);
    if (!box) continue;
    await goTo(Math.max(0, box.y + box.h / 2 - H * (box.h > 0.4 * H ? 0.41 : 0.45)));
    const y = await page.evaluate(() => scrollY);
    const pad = name === 'plane' ? 50 : 36;
    const clip = { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - y - pad), width: Math.min(W - Math.max(0, box.x - pad), box.w + pad * 2), height: box.h + pad * 2 };
    const ms = await page.evaluate((n) => ({ coin: 700, table: 800, laptop: 700, padlock: 700, globe: 900, trophy: 800, blocks: 650, cup: 900, cap: 850, plane: 800, doc: 700, chart: 800, reel: 700, flow: 900, mic: 800 })[n], name);
    const step = 50;
    await film(name, clip, step, Math.ceil(ms / step) + 2, () => page.evaluate((n) => window.__thread.react(n), name), 8);
  } else if (name === 'sway' || name === 'pluck') {
    // a run short enough to be seen whole, both ends fixed, once the reader stops (head line 0.72, tail line 0.1)
    const runs = (await page.evaluate(() => window.__thread.runs())).filter((x) => x.amp > 0);
    const fits = (x) => x.y1 - x.y0 + 20 <= 0.62 * H - 40;
    const r = (runs.filter(fits).length ? runs.filter(fits) : runs).sort((a, b) => b.y1 - b.y0 - (a.y1 - a.y0))[0];
    if (!r) continue;
    const flick = name === 'sway' ? 12 * 22 : 0;
    await goTo(Math.max(0, r.y1 + 10 - 0.72 * H - flick));
    // the crop follows the run down the page
    const clip = async () => {
      const y = await page.evaluate(() => scrollY);
      return { x: Math.round(r.x - 40), y: Math.max(0, Math.round(r.y0 - 30 - y)), width: 80, height: Math.min(H, Math.round(r.y1 - r.y0 + 60)) };
    };
    if (name === 'sway') {
      // a flick of the wheel: 12 frames of fast scrolling (about 1400px/s), then let go
      await film(name, clip, 50, 26, async () => {
        for (let i = 0; i < 12; i++) {
          await page.evaluate(() => {
            scrollBy(0, 22);
            window.__thread.advance(16);
          });
        }
      }, 13, true);
    } else {
      // plucked a third of the way down, as hard as it allows
      await film(name, clip, 50, 30, () => page.evaluate((yy) => window.__thread.pluck(yy, 14), r.y0 + (r.y1 - r.y0) * 0.35), 15, true);
    }
  } else if (name === 'swing') {
    await goTo(0);
    const box = await page.evaluate(() => {
      const r = document.querySelector('.pull').getBoundingClientRect();
      return { x: r.left, y: r.top };
    });
    const clip = { x: Math.max(0, box.x - 60), y: Math.max(0, box.y - 120), width: 300, height: 190 };
    await film(name, clip, 100, 32, () => page.evaluate(() => window.__thread.swing(0.7)), 8, true);
  }
}
rmSync(tmp, { recursive: true, force: true });
await browser.close();
