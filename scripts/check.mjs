// Acceptance checks (PLAN.md section 12, plus PLAN-v2.md section 8), run against a served build in headless Chrome.
//   npm run build && npm run preview   (v2's preview, http://localhost:4331/)
//   node scripts/check.mjs [url=http://localhost:4331/] [--only=viewports,reduced,nojs,content,perf,washes,stress,rest,reactions,valve,theme,sound,v1]
// Writes screenshots to checks/accept/ and a JSON report to checks/report.json. Needs Google Chrome installed.
import { chromium } from 'playwright-core';
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

setTimeout(() => {
  console.log('check.mjs: overall timeout');
  process.exit(2);
}, 15 * 60 * 1000).unref();

const url = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'http://localhost:4331/';
const only = (process.argv.find((a) => a.startsWith('--only=')) ?? '--only=all').slice(7);
const run = (k) => only === 'all' || only.split(',').includes(k);
const SIZES = [
  [1440, 900],
  [1024, 768],
  [768, 1024],
  [375, 812],
];
const out = 'checks/accept';
// v2: every screenshot check runs by day and by night (the system setting, as a reader's browser would report it)
const THEMES = ['light', 'dark'];
const sfx = (theme) => (theme === 'dark' ? '-dark' : '');
mkdirSync(out, { recursive: true });
const report = { url, viewports: {}, reduced: {}, noJs: {}, content: {}, perf: {}, washes: {}, stress: {}, rest: {}, reactions: {}, valve: {}, theme: {}, sound: {}, v1: {} };
const log = (...a) => console.log(...a);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctxFor = (w, h, extra = {}) =>
  browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 640, hasTouch: w < 640, ...extra });
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const introDone = (page) => page.waitForFunction(() => window.__thread?.introDone(), null, { timeout: 15000 });
const still = (page) =>
  page.waitForFunction(() => !window.__thread.active(), null, { timeout: 15000 }).catch(async (e) => {
    console.log('  never still:', JSON.stringify(await page.evaluate(() => window.__thread.state())));
    throw e;
  });
/** Scroll so the named drawing sits a little above the middle of the screen, and wait until everything is still. */
const toDrawing = async (page, name) => {
  await page.evaluate((n) => {
    const s = window.__thread.segments().find((x) => x.name === n);
    scrollTo(0, s.box.y + s.box.h / 2 - innerHeight * 0.45);
  }, name);
  await page.waitForTimeout(120);
  await still(page);
};
const REACTIONS = ['coin', 'table', 'laptop', 'padlock', 'globe', 'trophy', 'blocks', 'cup', 'cap', 'plane'];

// The exact script from PLAN.md section 12, check 3.
const THREAD_VS_TEXT = `(() => {
  const rects = [...document.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag')].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
  let hits = 0;
  for (const p of document.querySelectorAll('#thread .lines path')) {
    for (let d = 0, L = p.getTotalLength(); d <= L; d += 6) {
      const { x, y } = p.getPointAtLength(d), cx = x - scrollX, cy = y - scrollY;
      if (rects.some(r => cx > r.left - 4 && cx < r.right + 4 && cy > r.top - 2 && cy < r.bottom + 2)) hits++;
    }
  }
  return hits;
})()`;

// Same test, but every text element except the sticky nav (which the thread passes underneath by design), measured at
// the current scroll position.
const THREAD_VS_TEXT_NO_NAV = THREAD_VS_TEXT.replace(
  "document.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag')]",
  "document.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag')].filter(e => !e.closest('#nav'))",
);

for (const [theme, [w, h]] of run('viewports') ? THEMES.flatMap((t) => SIZES.map((s) => [t, s])) : []) {
  const v = (report.viewports[`${w}x${h}${sfx(theme)}`] = { errors: [] });
  const ctx = await ctxFor(w, h, { colorScheme: theme });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && v.errors.push(m.text()));
  page.on('pageerror', (e) => v.errors.push(e.message));
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(3600);
  v.cls = await page.evaluate(() => window.__cls);
  const dir = `${out}/${w}${sfx(theme)}`;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: `${dir}/01-hero.png` });

  // check 3: the thread never touches text
  v.threadVsText = await page.evaluate(THREAD_VS_TEXT);
  const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  let sweep = 0;
  for (let y = 0; y <= H; y += Math.round(h * 0.5)) {
    await page.evaluate((yy) => scrollTo(0, yy), y);
    await settle(page);
    sweep += await page.evaluate(THREAD_VS_TEXT_NO_NAV);
  }
  v.threadVsTextSweep = sweep;

  // screenshots: mid-unravel, each station at rest, the closer
  await page.evaluate(() => scrollTo(0, innerHeight * 0.31));
  await settle(page);
  await page.screenshot({ path: `${dir}/02-unravel.png` });
  const names = await page.$$eval('[data-draw]', (els) => els.map((e) => e.dataset.draw));
  for (const [i, n] of names.entries()) {
    await page.evaluate((i) => {
      const r = document.querySelectorAll('[data-draw]')[i].getBoundingClientRect();
      scrollTo(0, r.top + scrollY + r.height / 2 - innerHeight * 0.45);
    }, i);
    await settle(page);
    await page.screenshot({ path: `${dir}/${String(i + 3).padStart(2, '0')}-${n}.png` });
  }

  // check 4: scrub down and back up in 40px steps
  const violations = [];
  const scrub = async (y) => {
    await page.evaluate((yy) => scrollTo(0, yy), y);
    await settle(page);
    return page.evaluate(() => {
      const vh = innerHeight;
      const segs = window.__thread.segments();
      const bad = [];
      for (const s of segs) {
        if (!s.name || !s.box) continue;
        const top = s.box.y - scrollY;
        const bottom = top + s.box.h;
        const inMiddle = top >= vh * 0.3 && bottom <= vh * 0.7;
        if (inMiddle && !(s.a === 0 && s.b === 1)) bad.push(`${s.name} a=${s.a.toFixed(3)} b=${s.b.toFixed(3)} at y=${scrollY}`);
      }
      return bad;
    });
  };
  for (let y = 0; y <= H; y += 40) violations.push(...(await scrub(y)));
  violations.push(...(await scrub(H)));
  v.planeAtBottom = await page.evaluate(() => {
    const s = window.__thread.segments().find((x) => x.name === 'plane');
    return s ? { a: s.a, b: s.b } : null;
  });
  await page.screenshot({ path: `${dir}/14-closer.png` });
  for (let y = H; y >= 0; y -= 40) violations.push(...(await scrub(y)));
  violations.push(...(await scrub(0)));
  v.partialInMiddle = violations;
  v.portraitWholeAtTop = await page.evaluate(() => window.__thread.portrait().every((p) => p.a === 0 && p.b === 1));
  v.looseEndAtTop = await page.evaluate(() => {
    const s = window.__thread.segments()[0];
    return { a: s.a, b: +s.b.toFixed(4), px: +(s.b * s.len).toFixed(1) };
  });
  await page.screenshot({ path: `${dir}/15-back-at-top.png` });
  log(`${w}x${h}${sfx(theme)}`, JSON.stringify({ threadVsText: v.threadVsText, sweep: v.threadVsTextSweep, partial: violations.length, plane: v.planeAtBottom, portrait: v.portraitWholeAtTop, errors: v.errors.length, cls: v.cls }));
  await ctx.close();
}

// check 5 (and v2 check 5): reduced motion. Everything drawn, and nothing moves: not with time, not with scrolling,
// not with the pointer (hover on a drawing, a fast move across a run, a click on the portrait).
for (const [theme, [w, h]] of !run('reduced') ? [] : THEMES.flatMap((t) => [[t, [1440, 900]], [t, [375, 812]]])) {
  const r = (report.reduced[`${w}x${h}${sfx(theme)}`] = {});
  const ctx = await ctxFor(w, h, { reducedMotion: 'reduce', colorScheme: theme });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const snap = () =>
    page.evaluate(() => [...document.querySelectorAll('#thread path, .portrait mask path, .portrait__piece')].map((p) => [p.getAttribute('d'), p.getAttribute('stroke-dasharray'), p.getAttribute('stroke-dashoffset'), p.getAttribute('visibility'), p.getAttribute('mask')].join('|')).join('\n'));
  const first = await snap();
  r.allDrawn = await page.evaluate(() => window.__thread.segments().every((s) => s.a === 0 && s.b === 1) && window.__thread.portrait().every((p) => p.a === 0 && p.b === 1));
  r.artUnmasked = await page.evaluate(() => [...document.querySelectorAll('.portrait__piece')].every((p) => !p.hasAttribute('mask') && p.getAttribute('visibility') !== 'hidden'));
  // time: a MutationObserver on the thread, the portrait and the stations sees nothing for 2 s, and no frame is wanted
  r.time = await page.evaluate(
    () =>
      new Promise((done) => {
        let changes = 0;
        const mo = new MutationObserver((l) => (changes += l.length));
        for (const el of [document.querySelector('#thread'), document.querySelector('#portrait'), ...document.querySelectorAll('.station')]) mo.observe(el, { attributes: true, childList: true, subtree: true });
        setTimeout(() => {
          mo.disconnect();
          done({ domChanges: changes, active: window.__thread.active() });
        }, 2000);
      }),
  );
  // the pointer: click the portrait, hover a drawing, cross a run fast; then the hooks that would start life
  if (w >= 640) {
    const pb = await page.evaluate(() => {
      const b = document.querySelector('#portrait').getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    });
    await page.mouse.click(pb.x, pb.y);
  } else await page.touchscreen.tap(w / 2, 300);
  const coin = await page.evaluate(() => window.__thread.segments().find((x) => x.name === 'coin').box);
  await page.evaluate((y) => scrollTo(0, y), coin.y - 200);
  await settle(page);
  const cy = coin.y + coin.h / 2 - (await page.evaluate(() => scrollY));
  await page.mouse.move(coin.x - 200, cy);
  await page.mouse.move(coin.x + coin.w / 2, cy, { steps: 4 });
  await page.mouse.move(coin.x + coin.w + 200, cy + 30, { steps: 3 });
  r.hooksRefused = await page.evaluate(() => {
    const t = window.__thread;
    const y = t.runs().find((x) => x.amp)?.y0 + 30;
    return !t.react('coin') && (t.pluck(y, 9), !t.active());
  });
  await page.waitForTimeout(300);
  r.pointerMovesNothing = (await page.evaluate(() => scrollTo(0, 0)), await settle(page), await snap()) === first;
  let same = true;
  for (const f of [0.25, 0.5, 0.75, 1]) {
    await page.evaluate((ff) => scrollTo(0, ff * (document.documentElement.scrollHeight - innerHeight)), f);
    await settle(page);
    await page.screenshot({ path: `${out}/reduced-${w}${sfx(theme)}-${f}.png` });
    same = same && (await snap()) === first;
  }
  r.nothingMoves = same && r.time.domChanges === 0 && !r.time.active && r.pointerMovesNothing && r.hooksRefused;
  log('reduced', `${w}x${h}${sfx(theme)}`, JSON.stringify(r));
  await ctx.close();
}

// check 6: JavaScript disabled, content and portrait present
for (const [theme, [w, h]] of !run('nojs') ? [] : THEMES.flatMap((t) => [[t, [1440, 900]], [t, [375, 812]]])) {
  const n = (report.noJs[`${w}x${h}${sfx(theme)}`] = {});
  const ctx = await ctxFor(w, h, { javaScriptEnabled: false, colorScheme: theme });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  n.h1 = await page.textContent('h1');
  n.items = await page.$$eval('dt', (e) => e.length);
  n.companies = await page.$$eval('h2.company', (e) => e.map((x) => x.textContent.trim()));
  n.portraitVisible = await page.evaluate(() => {
    const svg = document.querySelector('.portrait svg');
    const pieces = [...document.querySelectorAll('.portrait__piece')];
    const r = svg.getBoundingClientRect();
    const ink = pieces.reduce((t, p) => t + (p.getAttribute('d') ?? '').length, 0);
    return getComputedStyle(svg).visibility === 'visible' && r.width > 300 && pieces.length > 100 && ink > 10000 && pieces.every((p) => !p.hasAttribute('mask') && getComputedStyle(p).visibility === 'visible');
  });
  n.threadPaths = await page.$$eval('#thread path', (e) => e.length);
  // night needs no JavaScript: the system setting alone turns the page
  n.paper = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  n.paperOk = n.paper === (theme === 'dark' ? 'rgb(25, 25, 25)' : 'rgb(255, 255, 255)');
  n.toggleHidden = await page.evaluate(() => document.querySelector('.nav__theme')?.hidden === true);
  await page.screenshot({ path: `${out}/nojs-${w}${sfx(theme)}.png`, fullPage: false });
  log('no-js', `${w}x${h}${sfx(theme)}`, JSON.stringify(n));
  await ctx.close();
}

// check 7: every word on the page is in CONTENT.md; no phone number anywhere in the output
if (run('content')) {
  const c = report.content;
  // the footer's thread length is measured on the reader's screen, so compare it as a number of metres, not a value
  const len = (s) => s.replace(/\d+(\.\d+)? m long/g, 'N m long');
  const norm = (s) => len(s.replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim());
  const content = norm(readFileSync('CONTENT.md', 'utf8'));
  const ctx = await ctxFor(1440, 900);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  const blocks = await page.$$eval('h1,h2,h3,p,dt,dd,.tile__fig,.tile__cap,.tag,.nav a,.btn,.early-role__role,.pull,.sound', (els) =>
    els.map((e) => {
      const clone = e.cloneNode(true);
      clone.querySelectorAll('.tag').forEach((t) => t.remove());
      return clone.textContent.replace(/\s+/g, ' ').trim();
    }),
  );
  // and the names the two icon-ish buttons carry (aria-label, tooltip)
  blocks.push(...(await page.$$eval('.nav__theme, .sound', (els) => els.flatMap((e) => [e.getAttribute('aria-label'), e.getAttribute('title')]).filter(Boolean))));
  c.blocksChecked = blocks.length;
  c.notInContent = blocks.filter((b) => b && !content.includes(len(b)));
  c.footer = blocks.find((b) => b.includes('single thread'));
  c.portraitAlt = await page.getAttribute('#portrait', 'aria-label');
  c.altInContent = content.includes(c.portraitAlt);
  const html = await page.content();
  await ctx.close();
  const files = [];
  const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : files.push(join(d, f))));
  if (existsSync('dist')) walk('dist');
  const phone = /\+?\d[\d\s().-]{7,}\d/g;
  const phoneHits = [];
  for (const f of files) {
    if (!/\.(html|js|css|json|svg|txt|xml)$/.test(f)) continue;
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(phone)) {
      const digits = m[0].replace(/\D/g, '');
      if (digits.length >= 9 && !/[.]/.test(m[0].slice(1, -1)) && /[\s()+-]/.test(m[0])) phoneHits.push(`${f}: ${m[0]}`);
    }
  }
  for (const m of html.matchAll(/tel:|\+91|\(\d{3}\)\s?\d{3}/g)) phoneHits.push(`page: ${m[0]}`);
  c.phoneLikeStrings = phoneHits;
  c.pdfInDist = files.filter((f) => /\.pdf$/i.test(f) || /reference\//.test(f));
  c.referencesToReferenceDir = files.filter((f) => /\.(html|js)$/.test(f) && readFileSync(f, 'utf8').includes('reference/'));
  log('content', JSON.stringify({ checked: c.blocksChecked, notInContent: c.notInContent, alt: c.altInContent, phone: c.phoneLikeStrings, pdf: c.pdfInDist }));
}

// check 8: performance budgets
if (run('perf')) {
  const p = report.perf;
  if (existsSync('dist')) {
    const js = [];
    const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f.endsWith('.js') && js.push(join(d, f))));
    walk('dist');
    const html = readFileSync('dist/index.html', 'utf8');
    const inline = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
    p.jsFiles = js.map((f) => ({ f, bytes: statSync(f).size, gzip: gzipSync(readFileSync(f)).length }));
    p.inlineScriptGzip = gzipSync(Buffer.from(inline)).length;
    p.jsGzipTotal = p.jsFiles.reduce((t, f) => t + f.gzip, 0) + p.inlineScriptGzip;
    p.htmlGzip = gzipSync(Buffer.from(html)).length;
  }
  for (const [w, h] of [
    [1440, 900],
    [375, 812],
  ]) {
    const ctx = await ctxFor(w, h);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.goto(url + (url.includes('?') ? '&' : '?') + 'perf', { waitUntil: 'load' });
    await page.waitForTimeout(3600);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Performance.enable');
    const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    await page.evaluate(() => {
      window.__frames = [];
      const loop = (t) => {
        window.__frames.push(t);
        if (window.__frames.length < 100000) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      window.__thread.resetPerf();
    });
    const m0 = await cdp.send('Performance.getMetrics');
    // a real reader's scroll: wheel input, a mix of slow and fast flicks, down then up
    await page.mouse.move(w / 2, h / 2);
    const steps = [];
    for (let y = 0; y < H; ) {
      const d = steps.length % 7 === 6 ? 420 : 90;
      steps.push(d);
      y += d;
    }
    for (const d of steps) {
      await page.mouse.wheel(0, d);
      await page.waitForTimeout(16);
    }
    for (const d of steps.slice(0, Math.ceil(steps.length / 2))) {
      await page.mouse.wheel(0, -d * 2);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(300);
    const m1 = await cdp.send('Performance.getMetrics');
    const metric = (m, n) => m.metrics.find((x) => x.name === n)?.value ?? 0;
    const stats = await page.evaluate(() => {
      const f = window.__frames;
      const gaps = f.slice(1).map((t, i) => t - f[i]);
      const perf = window.__thread.perf().slice();
      perf.sort((a, b) => a - b);
      const q = (arr, x) => arr[Math.min(arr.length - 1, Math.floor(arr.length * x))];
      gaps.sort((a, b) => a - b);
      return {
        frames: f.length,
        engineFrames: perf.length,
        engineMs: { median: +q(perf, 0.5).toFixed(3), p95: +q(perf, 0.95).toFixed(3), max: +perf[perf.length - 1].toFixed(3) },
        frameGapMs: { median: +q(gaps, 0.5).toFixed(1), p95: +q(gaps, 0.95).toFixed(1) },
      };
    });
    const scriptS = metric(m1, 'ScriptDuration') - metric(m0, 'ScriptDuration');
    stats.allScriptMsPerFrame = +((scriptS * 1000) / Math.max(1, stats.frames)).toFixed(3);
    stats.slowestEngineFrame = await page.evaluate(() => window.__thread.perfWorst());
    // Deterministic: replay scroll steps through the engine (fastest of 5 runs each, still at 4x CPU), which measures
    // the engine's own cost without the noise of other work on the machine.
    stats.bench = await page.evaluate((H) => {
      const t = window.__thread;
      const res = {};
      for (const step of [40, 120, 600]) {
        let worst = 0;
        let at = 0;
        let sum = 0;
        let n = 0;
        for (let y = 0; y + step <= H; y += 40) {
          const ms = t.bench(y, y + step);
          sum += ms;
          n++;
          if (ms > worst) {
            worst = ms;
            at = y;
          }
        }
        res[`step${step}px`] = { meanMs: +(sum / n).toFixed(3), worstMs: +worst.toFixed(3), worstAtY: at };
      }
      return res;
    }, H);
    // PLAN-v2.md section 7: during a sway, a pluck and a reaction, the engine's work per frame (the whole clock step: springs,
    // modes, bending and drawing), still at 4x CPU
    stats.life = {};
    const life = async (k, start) => {
      await still(page);
      await page.evaluate(() => window.__thread.resetPerf());
      await start();
      await page.waitForTimeout(200);
      await still(page);
      const ms = await page.evaluate(() => window.__thread.perf().slice().sort((a, b) => a - b));
      stats.life[k] = { frames: ms.length, p95: +(ms[Math.floor(ms.length * 0.95)] ?? 0).toFixed(3), max: +(ms[ms.length - 1] ?? 0).toFixed(3) };
    };
    const longest = await page.evaluate(() => window.__thread.runs().filter((r) => r.amp).sort((a, b) => b.y1 - b.y0 - (a.y1 - a.y0))[0]);
    await page.evaluate((y) => scrollTo(0, y), Math.max(0, longest.y1 - h * 0.7));
    await page.waitForTimeout(150);
    await life('sway', async () => {
      for (let i = 0; i < 10; i++) {
        await page.mouse.wheel(0, i < 5 ? 120 : -120);
        await page.waitForTimeout(16);
      }
    });
    await life('pluck', () => page.evaluate(() => {
      const r = window.__thread.runs().find((x) => x.amp && x.y0 < scrollY + innerHeight * 0.5 && x.y1 > scrollY + innerHeight * 0.5);
      return r && window.__thread.pluck(scrollY + innerHeight * 0.5, 14);
    }));
    for (const n of ['globe', 'cap', 'plane']) {
      await toDrawing(page, n);
      await life(n, () => page.evaluate((nn) => window.__thread.react(nn), n));
    }
    stats.lifeMaxMs = Math.max(...Object.values(stats.life).map((x) => x.max));
    p[`${w}x${h} @4x CPU`] = stats;
    log('perf', `${w}x${h}`, JSON.stringify(stats));
    await ctx.close();
  }
  // PLAN-v2.md section 7
  p.budgets = {
    jsGzipOk: p.jsGzipTotal <= 16 * 1024,
    htmlGzipOk: p.htmlGzip <= 60 * 1024,
    lifeUnder4ms: Object.keys(p).filter((k) => k.includes('@4x')).every((k) => p[k].lifeMaxMs < 4),
  };
  log('js gzip total', p.jsGzipTotal, 'html gzip', p.htmlGzip, JSON.stringify(p.budgets));
}

// v2 check 1: no wash or disc box overlaps any text box (4px margin). Measured with reduced motion, where every wash
// and the disc are fully in (--k = 1, scale 1, their largest), at the four sizes.
for (const [theme, [w, h]] of run('washes') ? THEMES.flatMap((t) => SIZES.map((s) => [t, s])) : []) {
  const ctx = await ctxFor(w, h, { reducedMotion: 'reduce', colorScheme: theme });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const r = (report.washes[`${w}x${h}${sfx(theme)}`] = await page.evaluate(() => {
    const box = (e) => {
      const r = e.getBoundingClientRect();
      return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height };
    };
    const text = [...document.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag')].filter((e) => !e.closest('#nav')).map((e) => [e, box(e)]).filter(([, b]) => b.w && b.h);
    const shapes = [...document.querySelectorAll('.wash, .portrait__disc')].map((e) => [e, box(e)]);
    const name = (e) => e.closest('[data-draw]')?.dataset.draw ?? 'disc';
    const label = (e) => `${e.tagName.toLowerCase()}${e.className ? '.' + String(e.className).split(' ')[0] : ''} "${e.textContent.trim().slice(0, 24)}"`;
    const hits = [];
    for (const [s, sb] of shapes) {
      for (const [t, tb] of text) {
        if (sb.l < tb.r + 4 && sb.r > tb.l - 4 && sb.t < tb.b + 4 && sb.b > tb.t - 4) hits.push(`${name(s)} x ${label(t)}`);
      }
    }
    const shown = shapes.filter(([s, b]) => b.w > 0 && getComputedStyle(s).opacity === '1').length;
    return { shapes: shapes.length, shown, hits };
  }));
  await page.screenshot({ path: `${out}/washes-${w}${sfx(theme)}.png`, fullPage: true });
  log('washes', `${w}x${h}${sfx(theme)}`, JSON.stringify(r));
  await ctx.close();
}

// v2 check 2: the thread versus text at full stretch. stress(1) and stress(-1) put every run at its largest sway and
// pluck displacement and the loose end at its widest swing; the PLAN.md script, at the top and down the page, finds nothing.
for (const [w, h] of run('stress') ? SIZES : []) {
  const s = (report.stress[`${w}x${h}`] = {});
  const ctx = await ctxFor(w, h);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await introDone(page);
  await still(page);
  const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const ds = () => page.evaluate(() => [...document.querySelectorAll('#thread .lines path')].map((p) => p.getAttribute('d')));
  const rest = await ds();
  for (const k of [1, -1]) {
    await page.evaluate(() => scrollTo(0, 0));
    await settle(page);
    await page.evaluate((kk) => window.__thread.stress(kk), k);
    const bent = (await ds()).filter((d, i) => d !== rest[i]).length;
    const top = await page.evaluate(THREAD_VS_TEXT);
    let sweep = 0;
    for (let y = 0; y <= H; y += Math.round(h * 0.5)) {
      await page.evaluate((yy) => scrollTo(0, yy), y);
      await settle(page);
      sweep += await page.evaluate(THREAD_VS_TEXT_NO_NAV);
    }
    s[k > 0 ? 'right' : 'left'] = { bent, top, sweep };
  }
  await page.evaluate(() => window.__thread.stress(0));
  s.runs = await page.evaluate(() => window.__thread.runs().map((r) => +r.amp.toFixed(1)));
  s.ok = s.right.top + s.right.sweep + s.left.top + s.left.sweep === 0 && s.right.bent > 1 && s.left.bent > 1;
  log('stress', `${w}x${h}`, JSON.stringify(s));
  await ctx.close();
}

// v2 check 3: still at rest. After a load, a scroll and 2.5 s, a MutationObserver on #thread, the stations (and their
// washes), #portrait and the nav sees nothing for the next 2 s, no animation frame is requested and __thread.active() is
// false. Then the same after the reader has done everything at once: a flick of the wheel, a pluck and a reaction.
for (const [w, h] of run('rest') ? [[1440, 900], [375, 812]] : []) {
  const r = (report.rest[`${w}x${h}`] = {});
  const ctx = await ctxFor(w, h);
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__raf = 0;
    window.requestAnimationFrame = (cb) => {
      window.__raf++;
      return raf(cb);
    };
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(3600);
  const quiet = () =>
    page.evaluate(
      () =>
        new Promise((done) => {
          let changes = 0;
          const mo = new MutationObserver((l) => (changes += l.length));
          const opts = { attributes: true, childList: true, subtree: true, characterData: true };
          for (const el of [document.querySelector('#thread'), document.querySelector('#portrait'), document.querySelector('#nav'), ...document.querySelectorAll('.station')]) if (el) mo.observe(el, opts);
          const raf0 = window.__raf;
          setTimeout(() => {
            mo.disconnect();
            done({ domChanges: changes, framesRequested: window.__raf - raf0, active: window.__thread.active(), scrollY });
          }, 2000);
        }),
    );
  await page.mouse.move(w / 2, h / 2);
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 160);
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(2500);
  r.afterScroll = await quiet();
  await toDrawing(page, 'trophy');
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, i < 3 ? 140 : -140);
    await page.waitForTimeout(16);
  }
  r.started = await page.evaluate(() => {
    const t = window.__thread;
    const mid = scrollY + innerHeight * 0.5;
    const run = t.runs().find((x) => x.amp && x.y0 < scrollY + innerHeight && x.y1 > scrollY);
    return { pluck: run ? t.pluck((Math.max(run.y0, scrollY) + Math.min(run.y1, scrollY + innerHeight)) / 2, 14) : false, react: t.react('trophy'), mid };
  });
  await page.waitForTimeout(2500);
  r.afterLife = await quiet();
  r.valves = await page.evaluate(() => window.__thread.state().valves);
  r.ok = [r.afterScroll, r.afterLife].every((q) => q.domChanges === 0 && q.framesRequested === 0 && !q.active) && r.started.pluck && r.started.react && r.valves === 0;
  log('rest', `${w}x${h}`, JSON.stringify(r));
  await ctx.close();
}

// v2 check 4: there and back. Each of the ten reactions moves its drawing, and afterwards the path's d is exactly the
// string it was before (and the wash is back to its size). The clock is stepped by hand so every reaction runs whole. Then
// the same through the reader's own input: hover (or a tap on a phone), the portrait redrawing on a click, and "Email me".
for (const [w, h] of run('reactions') ? [[1440, 900], [375, 812]] : []) {
  const r = (report.reactions[`${w}x${h}`] = { each: {} });
  const ctx = await ctxFor(w, h);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await introDone(page);
  for (const n of REACTIONS) {
    await toDrawing(page, n);
    r.each[n] = await page.evaluate((nn) => {
      const t = window.__thread;
      const i = t.segments().findIndex((x) => x.name === nn);
      const p = document.querySelectorAll('#thread .lines path')[i];
      const st = document.querySelector(`[data-draw="${nn}"]`);
      const before = p.getAttribute('d');
      t.freeze(true);
      const started = t.react(nn);
      let moved = 0;
      for (let k = 0; k < 25; k++) {
        t.advance(50);
        if (p.getAttribute('d') !== before) moved++;
      }
      const back = p.getAttribute('d') === before;
      const wash = st.style.getPropertyValue('--r') === '';
      t.freeze(false);
      return { started, movedFrames: moved, back, wash };
    }, n);
  }
  r.allBack = Object.values(r.each).every((x) => x.started && x.movedFrames >= 8 && x.back && x.wash);
  // the reader's input
  const dOf = (n) => page.evaluate((nn) => document.querySelectorAll('#thread .lines path')[window.__thread.segments().findIndex((x) => x.name === nn)].getAttribute('d'), n);
  await toDrawing(page, 'coin');
  const coin = await page.evaluate(() => {
    const b = window.__thread.segments().find((x) => x.name === 'coin').box;
    return { x: b.x + b.w / 2, y: b.y + b.h / 2 - scrollY };
  });
  const coinRest = await dOf('coin');
  if (w >= 640) {
    await page.mouse.move(coin.x - 300, coin.y);
    await page.mouse.move(coin.x, coin.y, { steps: 3 });
  } else await page.touchscreen.tap(coin.x, coin.y);
  await page.waitForTimeout(150);
  r.pointerStarts = (await dOf('coin')) !== coinRest;
  await page.waitForTimeout(1200);
  r.pointerBack = (await dOf('coin')) === coinRest;
  // "Email me" sends the plane (the mail link is stopped here, after the engine's own listener has run)
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(200);
  await still(page);
  const planeRest = await dOf('plane');
  await page.evaluate(() => {
    const b = document.querySelector('.closer .btn--primary');
    b.addEventListener('click', (e) => e.preventDefault(), { once: true });
    b.click();
  });
  await page.waitForTimeout(150);
  r.emailSendsPlane = (await dOf('plane')) !== planeRest;
  await page.waitForTimeout(1000);
  r.planeBack = (await dOf('plane')) === planeRest;
  // the portrait, clicked at the top once drawn, draws itself again
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(200);
  await still(page);
  const pb = await page.evaluate(() => {
    const b = document.querySelector('#portrait').getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height * 0.4 };
  });
  if (w >= 640) await page.mouse.click(pb.x, pb.y);
  else await page.touchscreen.tap(pb.x, pb.y);
  await page.waitForTimeout(100);
  r.portraitRedraws = await page.evaluate(() => !window.__thread.introDone() && window.__thread.portrait().some((p) => !(p.a === 0 && p.b === 1)));
  await introDone(page);
  r.portraitWholeAgain = await page.evaluate(() => window.__thread.portrait().every((p) => p.a === 0 && p.b === 1));
  r.valves = await page.evaluate(() => window.__thread.state().valves);
  r.ok = r.allBack && r.pointerStarts && r.pointerBack && r.emailSendsPlane && r.planeBack && r.portraitRedraws && r.portraitWholeAgain && r.valves === 0;
  log('reactions', `${w}x${h}`, JSON.stringify({ ok: r.ok, valves: r.valves, allBack: r.allBack, pointer: [r.pointerStarts, r.pointerBack], plane: [r.emailSendsPlane, r.planeBack], portrait: [r.portraitRedraws, r.portraitWholeAgain] }));
  if (!r.allBack) log('  ', JSON.stringify(r.each));
  await ctx.close();
}

// The safety valve (not in PLAN-v2.md section 8; asked for after Stage B): a clock that keeps running 4 s after the
// reader's last input puts everything back to rest and stops. A test hook jams the clock (every run bowed halfway, and
// claiming to move for ever); the page must go still on its own, every path back to its rest string, and stay still.
for (const [w, h] of run('valve') ? [[1440, 900], [375, 812]] : []) {
  const v = (report.valve[`${w}x${h}`] = {});
  const ctx = await ctxFor(w, h);
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__raf = 0;
    window.requestAnimationFrame = (cb) => {
      window.__raf++;
      return raf(cb);
    };
  });
  await page.goto(url, { waitUntil: 'load' });
  await introDone(page);
  await toDrawing(page, 'globe');
  const ds = () => page.evaluate(() => [...document.querySelectorAll('#thread .lines path')].map((p) => p.getAttribute('d')));
  const rest = await ds();
  // the clock may already have run a while since the last input (settling the scroll): the valve allows 4 s in all
  v.runSinceInputMs = await page.evaluate(() => window.__thread.state().sinceStim);
  v.jammed = await page.evaluate(() => window.__thread.jam());
  await page.waitForTimeout(400);
  v.bentWhileJammed = (await ds()).filter((d, i) => d !== rest[i]).length;
  v.activeWhileJammed = await page.evaluate(() => window.__thread.active());
  const t0 = Date.now();
  await page.waitForFunction(() => !window.__thread.active(), null, { timeout: 10000 }).catch(() => {});
  v.stoppedAfterMs = Date.now() - t0 + 400;
  v.state = await page.evaluate(() => window.__thread.state());
  v.backAtRest = (await ds()).every((d, i) => d === rest[i]);
  v.quiet = await page.evaluate(
    () =>
      new Promise((done) => {
        let changes = 0;
        const mo = new MutationObserver((l) => (changes += l.length));
        for (const el of [document.querySelector('#thread'), document.querySelector('#portrait'), ...document.querySelectorAll('.station')]) mo.observe(el, { attributes: true, childList: true, subtree: true });
        const raf0 = window.__raf;
        setTimeout(() => {
          mo.disconnect();
          done({ domChanges: changes, framesRequested: window.__raf - raf0, active: window.__thread.active() });
        }, 2000);
      }),
  );
  v.ok = v.jammed && v.bentWhileJammed > 0 && v.activeWhileJammed && Math.abs(v.stoppedAfterMs - (4000 - v.runSinceInputMs)) < 900 && v.backAtRest && v.state.valves === 1 && !v.state.jammed && v.quiet.domChanges === 0 && v.quiet.framesRequested === 0 && !v.quiet.active;
  log('valve', `${w}x${h}`, JSON.stringify({ ok: v.ok, bent: v.bentWhileJammed, runSinceInputMs: Math.round(v.runSinceInputMs), stoppedAfterMs: v.stoppedAfterMs, backAtRest: v.backAtRest, valves: v.state.valves, quiet: v.quiet }));
  await ctx.close();
}

// v2 (Stage C): day and night. With no choice made the page follows the system; the toggle pins the other theme, which
// survives a reload and is in place before anything is painted (the inline script in <head>); choosing the system's own
// theme forgets the choice. In both themes the body text and the muted text keep at least 4.5:1 against the paper.
if (run('theme')) {
  const t = report.theme;
  const look = (page) =>
    page.evaluate(() => {
      const b = document.querySelector('.nav__theme');
      return {
        theme: document.documentElement.dataset.theme ?? null,
        pressed: b?.getAttribute('aria-pressed') ?? null,
        shown: !!b && !b.hidden && b.getBoundingClientRect().width > 0,
        paper: getComputedStyle(document.body).backgroundColor,
        thread: getComputedStyle(document.querySelector('#thread')).color,
        stored: localStorage.getItem('theme'),
        bar: [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.content),
      };
    });
  const contrast = (page) =>
    page.evaluate(() => {
      const rgba = (c) => (c.match(/[\d.]+/g) ?? []).map(Number);
      const lum = ([r, g, b]) => [r, g, b].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      const paper = rgba(getComputedStyle(document.body).backgroundColor);
      const out = {};
      for (const sel of ['.closer__sub', 'dd', '.nav__link', '.footer p', '.closer__addr']) {
        const e = document.querySelector(sel);
        if (!e) continue;
        const [r, g, b, a = 1] = rgba(getComputedStyle(e).color);
        const ink = [r, g, b].map((v, i) => v * a + paper[i] * (1 - a));
        const [hi, lo] = [lum(ink), lum(paper)].sort((x, y) => y - x);
        out[sel] = +((hi + 0.05) / (lo + 0.05)).toFixed(2);
      }
      return out;
    });
  const paperOf = (dark) => (dark ? 'rgb(25, 25, 25)' : 'rgb(255, 255, 255)');
  for (const system of THEMES) {
    const ctx = await ctxFor(1440, 900, { colorScheme: system });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'load' });
    const r = (t[system] = {});
    const night = system === 'dark';
    r.start = await look(page);
    r.contrastStart = await contrast(page);
    await page.click('.nav__theme');
    await page.waitForTimeout(700);
    r.toggled = await look(page);
    r.contrastToggled = await contrast(page);
    // reload: the choice is on <html> and painted by the time the document has parsed
    await page.reload({ waitUntil: 'domcontentloaded' });
    r.parsed = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme ?? null, paper: getComputedStyle(document.documentElement).backgroundColor }));
    await page.waitForLoadState('load');
    r.reloaded = await look(page);
    await page.click('.nav__theme');
    await page.waitForTimeout(700);
    r.back = await look(page);
    const other = night ? 'light' : 'dark';
    const minContrast = Math.min(...Object.values(r.contrastStart), ...Object.values(r.contrastToggled));
    r.ok =
      r.start.shown && r.start.theme === null && r.start.pressed === String(night) && r.start.paper === paperOf(night) &&
      r.toggled.theme === other && r.toggled.pressed === String(!night) && r.toggled.paper === paperOf(!night) && r.toggled.stored === other &&
      r.toggled.bar.every((c) => c === (night ? '#ffffff' : '#191919')) &&
      r.parsed.theme === other && r.parsed.paper === paperOf(!night) && r.reloaded.paper === paperOf(!night) &&
      r.back.theme === null && r.back.stored === null && r.back.paper === paperOf(night) && r.back.pressed === String(night) &&
      minContrast >= 4.5;
    r.minContrast = minContrast;
    log('theme', `system ${system}`, JSON.stringify({ ok: r.ok, start: r.start.paper, toggled: [r.toggled.theme, r.toggled.paper, r.toggled.stored, r.toggled.bar.join(' ')], parsed: r.parsed, back: [r.back.theme, r.back.stored, r.back.paper], thread: [r.start.thread, r.toggled.thread], minContrast }));
    await ctx.close();
  }
}

// v2 (Stage C): sound. Off by default: a click on the thread plucks it in silence and no AudioContext is even made.
// With the footer's toggle on, a click (desktop) or a tap (phone) that plucks a run plays exactly one note, on the
// pentatonic scale, lower for a longer run; a pointer sweeping across a run (hover) plucks it but plays nothing, nor does
// hovering a drawing; switched off again, a click is silent. With reduced motion there is no toggle at all.
if (run('sound')) {
  const PENTA = [0, 2, 4, 7, 9];
  for (const [w, h] of [
    [1440, 900],
    [375, 812],
  ]) {
    const s = (report.sound[`${w}x${h}`] = {});
    const touch = w < 640;
    const ctx = await ctxFor(w, h);
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'load' });
    await introDone(page);
    const sound = () => page.evaluate(() => window.__thread.sound());
    const plucks = () => page.evaluate(() => window.__thread.state().plucks);
    // the longest run that fits on screen, scrolled to the middle
    const r = await page.evaluate((hh) => window.__thread.runs().filter((x) => x.amp && x.y1 - x.y0 < hh * 0.6).sort((a, b) => b.y1 - b.y0 - (a.y1 - a.y0))[0], h);
    await page.evaluate((yy) => scrollTo(0, yy), (r.y0 + r.y1) / 2 - h / 2);
    await page.waitForTimeout(150);
    await still(page);
    const at = await page.evaluate((rr) => {
      const run = window.__thread.runs().find((x) => x.y0 === rr.y0);
      return { x: run.x - scrollX, y: (run.y0 + run.y1) / 2 - scrollY };
    }, r);
    const hit = async () => {
      if (touch) await page.touchscreen.tap(at.x + 3, at.y);
      else await page.mouse.click(at.x + 3, at.y);
      await page.waitForTimeout(160);
    };
    const sweep = async () => {
      await page.mouse.move(at.x - 60, at.y + 40);
      await page.mouse.move(at.x + 60, at.y + 40, { steps: 4 });
      await page.waitForTimeout(160);
    };
    s.toggleShown = await page.evaluate(() => { const b = document.querySelector('.sound'); return !!b && !b.hidden && b.getBoundingClientRect().width > 0 && b.getAttribute('aria-pressed') === 'false'; });
    s.start = await sound();
    let p0 = await plucks();
    await hit();
    s.offClickPlucked = (await plucks()) > p0 || (await page.evaluate(() => window.__thread.active()));
    s.off = await sound();
    await still(page);
    await page.click('.sound');
    s.pressed = await page.evaluate(() => document.querySelector('.sound').getAttribute('aria-pressed'));
    s.afterOn = await sound();
    await page.evaluate((yy) => scrollTo(0, yy), (r.y0 + r.y1) / 2 - h / 2);
    await page.waitForTimeout(150);
    await still(page);
    await hit();
    s.click = await sound();
    await still(page);
    if (!touch) {
      p0 = await plucks();
      await sweep();
      s.sweepPlucked = (await plucks()) > p0 || (await page.evaluate(() => window.__thread.active()));
      s.sweep = await sound();
      await still(page);
    }
    // the note: on the scale, and lower for a longer run (compare with the shortest run on the page)
    const lens = await page.evaluate(() => window.__thread.runs().filter((x) => x.amp).map((x) => x.y1 - x.y0));
    s.noteFor = { len: Math.round(r.y1 - r.y0), midi: s.click.last?.midi };
    s.onScale = PENTA.includes((s.click.last?.midi ?? -1) % 12);
    s.noteMatches = (await page.evaluate((l) => window.__thread.noteFor(l), r.y1 - r.y0)) === s.click.last?.midi;
    s.scale = await page.evaluate((ls) => ls.map((l) => [Math.round(l), window.__thread.noteFor(l)]), [Math.min(...lens), Math.max(...lens), 150, 300, 600, 1200]);
    s.longerIsLower = s.scale.slice(2).every(([, m], i, a) => i === 0 || m < a[i - 1][1]);
    await page.click('.sound');
    await page.evaluate((yy) => scrollTo(0, yy), (r.y0 + r.y1) / 2 - h / 2);
    await page.waitForTimeout(150);
    await still(page);
    await hit();
    s.offAgain = await sound();
    s.ok =
      s.toggleShown && !s.start.on && !s.start.context && s.start.notes === 0 && s.offClickPlucked && s.off.notes === 0 && !s.off.context &&
      s.pressed === 'true' && s.afterOn.on && s.afterOn.context && s.afterOn.notes === 0 && s.click.notes === 1 && s.onScale && s.noteMatches && s.longerIsLower &&
      (touch || (s.sweepPlucked && s.sweep.notes === 1)) && !s.offAgain.on && s.offAgain.notes === 1;
    log('sound', `${w}x${h}`, JSON.stringify({ ok: s.ok, shown: s.toggleShown, start: s.start, offClick: [s.offClickPlucked, s.off.notes, s.off.context], on: s.afterOn.on, click: s.click.notes, note: s.click.last, run: s.noteFor.len, scale: s.scale, sweep: touch ? 'n/a' : [s.sweepPlucked, s.sweep.notes], offAgain: s.offAgain.notes }));
    await ctx.close();
  }
  // reduced motion: no toggle
  const ctx = await ctxFor(1440, 900, { reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  report.sound.reducedHidden = await page.evaluate(() => { const b = document.querySelector('.sound'); return b.hidden || b.getBoundingClientRect().width === 0; });
  log('sound', 'reduced motion, toggle hidden:', report.sound.reducedHidden);
  await ctx.close();
}

// v2 check 7: v1 untouched. main is still the v1.0 commit, the frozen copy is byte-for-byte the same, nothing pushed.
if (run('v1')) {
  const v = report.v1;
  const ref = (p) => (existsSync(`.git/${p}`) ? readFileSync(`.git/${p}`, 'utf8').trim() : (readFileSync('.git/packed-refs', 'utf8').match(new RegExp(`^([0-9a-f]{40}) ${p}$`, 'm')) ?? [])[1]);
  v.main = ref('refs/heads/main');
  v.originMain = ref('refs/remotes/origin/main');
  v.mainIsV1 = v.main?.startsWith('939417d') ?? false;
  v.originMainIsV1 = v.originMain?.startsWith('939417d') ?? false;
  v.remoteBranches = existsSync('.git/refs/remotes/origin') ? readdirSync('.git/refs/remotes/origin') : [];
  v.v2NotPushed = !v.remoteBranches.includes('v2');
  v.frozenHash = createHash('sha256').update(readFileSync('versions/v1/site/index.html')).digest('hex');
  v.frozenOk = v.frozenHash.startsWith('ce670537ea5f5bfc');
  log('v1', JSON.stringify(v));
}

await browser.close();
if (only === 'all') writeFileSync('checks/report.json', JSON.stringify(report, null, 2));
log('report written to checks/report.json');
