// Acceptance checks (PLAN.md section 12, plus PLAN-v2.md section 8), run against a served build in headless Chrome.
//   npm run build && npm run preview   (v2's preview, http://localhost:4331/)
//   node scripts/check.mjs [url=http://localhost:4331/] [--only=viewports,reduced,nojs,content,perf,washes,rest,v1]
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
mkdirSync(out, { recursive: true });
const report = { url, viewports: {}, reduced: {}, noJs: {}, content: {}, perf: {}, washes: {}, rest: {}, v1: {} };
const log = (...a) => console.log(...a);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctxFor = (w, h, extra = {}) =>
  browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 640, hasTouch: w < 640, ...extra });
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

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

for (const [w, h] of run('viewports') ? SIZES : []) {
  const v = (report.viewports[`${w}x${h}`] = { errors: [] });
  const ctx = await ctxFor(w, h);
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
  const dir = `${out}/${w}`;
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
  log(`${w}x${h}`, JSON.stringify({ threadVsText: v.threadVsText, sweep: v.threadVsTextSweep, partial: violations.length, plane: v.planeAtBottom, portrait: v.portraitWholeAtTop, errors: v.errors.length, cls: v.cls }));
  await ctx.close();
}

// check 5: reduced motion, everything drawn and nothing moves
for (const [w, h] of !run('reduced') ? [] : [
  [1440, 900],
  [375, 812],
]) {
  const r = (report.reduced[`${w}x${h}`] = {});
  const ctx = await ctxFor(w, h, { reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const snap = () =>
    page.evaluate(() => [...document.querySelectorAll('#thread path, .portrait mask path, .portrait__piece')].map((p) => [p.getAttribute('d')?.length, p.getAttribute('stroke-dasharray'), p.getAttribute('stroke-dashoffset'), p.getAttribute('visibility'), p.getAttribute('mask')].join('|')).join('\n'));
  const first = await snap();
  r.allDrawn = await page.evaluate(() => window.__thread.segments().every((s) => s.a === 0 && s.b === 1) && window.__thread.portrait().every((p) => p.a === 0 && p.b === 1));
  r.artUnmasked = await page.evaluate(() => [...document.querySelectorAll('.portrait__piece')].every((p) => !p.hasAttribute('mask') && p.getAttribute('visibility') !== 'hidden'));
  let same = true;
  for (const f of [0.25, 0.5, 0.75, 1]) {
    await page.evaluate((ff) => scrollTo(0, ff * (document.documentElement.scrollHeight - innerHeight)), f);
    await settle(page);
    await page.screenshot({ path: `${out}/reduced-${w}-${f}.png` });
    same = same && (await snap()) === first;
  }
  r.nothingMoves = same;
  log('reduced', `${w}x${h}`, JSON.stringify(r));
  await ctx.close();
}

// check 6: JavaScript disabled, content and portrait present
for (const [w, h] of !run('nojs') ? [] : [
  [1440, 900],
  [375, 812],
]) {
  const n = (report.noJs[`${w}x${h}`] = {});
  const ctx = await ctxFor(w, h, { javaScriptEnabled: false });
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
  await page.screenshot({ path: `${out}/nojs-${w}.png`, fullPage: false });
  log('no-js', `${w}x${h}`, JSON.stringify(n));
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
  const blocks = await page.$$eval('h1,h2,h3,p,dt,dd,.tile__fig,.tile__cap,.tag,.nav a,.btn,.early-role__role', (els) =>
    els.map((e) => {
      const clone = e.cloneNode(true);
      clone.querySelectorAll('.tag').forEach((t) => t.remove());
      return clone.textContent.replace(/\s+/g, ' ').trim();
    }),
  );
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
    p[`${w}x${h} @4x CPU`] = stats;
    log('perf', `${w}x${h}`, JSON.stringify(stats));
    await ctx.close();
  }
  // PLAN-v2.md section 7
  p.budgets = { jsGzipOk: p.jsGzipTotal <= 16 * 1024, htmlGzipOk: p.htmlGzip <= 60 * 1024 };
  log('js gzip total', p.jsGzipTotal, 'html gzip', p.htmlGzip, JSON.stringify(p.budgets));
}

// v2 check 1: no wash or disc box overlaps any text box (4px margin). Measured with reduced motion, where every wash
// and the disc are fully in (--k = 1, scale 1, their largest), at the four sizes.
for (const [w, h] of run('washes') ? SIZES : []) {
  const ctx = await ctxFor(w, h, { reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const r = (report.washes[`${w}x${h}`] = await page.evaluate(() => {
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
  log('washes', `${w}x${h}`, JSON.stringify(r));
  await ctx.close();
}

// v2 at rest (PLAN-v2.md section 7; the full check 3 comes with the motion work): after a load, a scroll and 2.5 s, no
// animation frames are requested and nothing in #thread, the stations or #portrait changes for the next 2 s.
for (const [w, h] of run('rest') ? [[1440, 900], [375, 812]] : []) {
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
  await page.mouse.move(w / 2, h / 2);
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 160);
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(2500);
  const r = (report.rest[`${w}x${h}`] = await page.evaluate(
    () =>
      new Promise((done) => {
        let changes = 0;
        const mo = new MutationObserver((l) => (changes += l.length));
        const opts = { attributes: true, childList: true, subtree: true, characterData: true };
        for (const el of [document.querySelector('#thread'), document.querySelector('#portrait'), document.querySelector('#nav'), ...document.querySelectorAll('.station')]) if (el) mo.observe(el, opts);
        const raf0 = window.__raf;
        setTimeout(() => {
          mo.disconnect();
          done({ domChanges: changes, framesRequested: window.__raf - raf0, scrollY });
        }, 2000);
      }),
  ));
  log('rest', `${w}x${h}`, JSON.stringify(r));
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
