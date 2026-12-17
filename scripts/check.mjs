// Acceptance checks (PLAN.md section 12, PLAN-v2.md section 8, PLAN-v3.md section 15), run against a served build in
// headless Chrome.
//   npm run build && npm run preview   (v3's preview, http://localhost:4331/)
//   node scripts/check.mjs [url=http://localhost:4331/] [--only=viewports,reduced,nojs,content,words,split,rows,sign,flight,final,pipeline,media,video,perf,washes,stress,rest,reactions,valve,theme,play,frozen] [--ship]
// Writes screenshots to checks/accept/ and a JSON report to checks/report.json. Needs Google Chrome installed.
import { chromium } from 'playwright-core';
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

setTimeout(() => {
  console.log('check.mjs: overall timeout');
  process.exit(2);
}, 30 * 60 * 1000).unref();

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
const report = { url, viewports: {}, reduced: {}, noJs: {}, content: {}, words: {}, split: {}, rows: {}, sign: {}, flight: {}, final: {}, pipeline: {}, media: {}, video: {}, perf: {}, washes: {}, stress: {}, rest: {}, reactions: {}, valve: {}, theme: {}, play: {}, frozen: {} };
// v3: media, images and buttons count as text: the thread never touches them either (PLAN-v3.md section 2, rule 4)
// (a picture inside a .media frame counts as its frame: a zoomed phone crop overflows the frame, clipped, and only the
// frame is seen)
const TEXT_SEL = 'h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag,img:not(.media img),video:not(.media video),.media,.reel-card,.badge,button';
const log = (...a) => console.log(...a);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
// the thread plays on its own while the reader reads; every check but the play check switches that off before the page
// loads, so a still page is still
const ctxFor = async (w, h, extra = {}, play = false) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 640, hasTouch: w < 640, ...extra });
  if (!play) await ctx.addInitScript(() => (window.__threadPlay = false));
  return ctx;
};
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
    // (a slot taller than 0.4 of the screen is centred between the tail and head lines)
    scrollTo(0, s.box.y + s.box.h / 2 - innerHeight * (s.box.h > 0.4 * innerHeight ? 0.41 : 0.45));
  }, name);
  await page.waitForTimeout(120);
  await still(page);
};
/** v3: the plane darts only while it is parked: scroll to the last position before it takes off. */
const toParked = async (page) => {
  await toDrawing(page, 'plane');
  await page.evaluate(async () => {
    const t = window.__thread;
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const fi = t.segments().findIndex((x) => x.fly);
    const si = t.segments().findIndex((x) => x.name === 'plane');
    if (fi < 0) return;
    let y = Math.max(0, t.segments()[si].box.y - innerHeight);
    scrollTo(0, y);
    await frame();
    while (t.segments()[si].b < 1) { y += 8; scrollTo(0, y); await frame(); }
    while (t.rider().flying) { y -= 1; scrollTo(0, y); await frame(); }
  });
  await page.waitForTimeout(150);
  await still(page);
};
const REACTIONS = ['coin', 'table', 'laptop', 'padlock', 'globe', 'trophy', 'blocks', 'cup', 'cap', 'plane', 'doc', 'chart', 'reel', 'mic'];

// The exact script from PLAN.md section 12, check 3.
const THREAD_VS_TEXT = `(() => {
  // (v3.1: a card of the sideways flowchart is only where its scroller shows it)
  const clip = (e) => { const r = e.getBoundingClientRect(), k = e.parentElement && e.parentElement.closest('.pipe'); if (!k) return r; const q = k.getBoundingClientRect(), left = Math.max(r.left, q.left), right = Math.min(r.right, q.right), top = Math.max(r.top, q.top), bottom = Math.min(r.bottom, q.bottom); return { left, right, top, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top) }; };
  const rects = [...document.querySelectorAll('${TEXT_SEL}')].map(clip).filter(r => r.width && r.height);
  let hits = 0;
  for (const p of document.querySelectorAll('#thread .lines path:not(.rider)')) {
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
  `document.querySelectorAll('${TEXT_SEL}')]`,
  `document.querySelectorAll('${TEXT_SEL}')].filter(e => !e.closest('#nav'))`,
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
        // (v3: the signature is written while it is on screen, by design: PLAN-v3.md section 5.2)
        if (!s.name || !s.box || s.name === 'plane') continue;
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
  log(`${w}x${h}${sfx(theme)}`, JSON.stringify({ threadVsText: v.threadVsText, sweep: v.threadVsTextSweep, partial: violations.length, partialAt: violations.slice(0, 3), plane: v.planeAtBottom, portrait: v.portraitWholeAtTop, errors: v.errors.length, cls: v.cls }));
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
  n.points = await page.$$eval('.points li', (e) => e.length);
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
  n.toggleHidden = await page.evaluate(() => getComputedStyle(document.querySelector('.nav__theme')).display === 'none');
  await page.screenshot({ path: `${out}/nojs-${w}${sfx(theme)}.png`, fullPage: false });
  log('no-js', `${w}x${h}${sfx(theme)}`, JSON.stringify(n));
  await ctx.close();
}

// check 7 (v3): every word on the page is in CONTENT-v3.md (or, where it is silent, CONTENT.md), and every string in
// CONTENT-v3.md that is not owed is on the page; no OWED, CONFIRM or TODO in the built page; no phone number anywhere
if (run('content')) {
  const c = report.content;
  // the footer's thread length is measured on the reader's screen, so compare it as a number of metres, not a value
  const len = (s) => s.replace(/\d+(\.\d+)? m long/g, 'N m long');
  const norm = (s) => len(s.replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim());
  const v3md = readFileSync('CONTENT-v3.md', 'utf8');
  const content = norm(v3md + '\n' + readFileSync('CONTENT.md', 'utf8'));
  const ctx = await ctxFor(1440, 900);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
    // (v3: a row of links is read link by link, without its arrows; a step of the pipeline, by its name and its line)
  const blocks = await page.$$eval('h1,h2,h3,p:not(.footer__links,.project__links),li:not(.tile,.pipe li),dt,dd,figcaption,.tile__fig,.tile__cap,.tag,.card__tag,.label__sub,.nav a,.footer a,.project__links a,.pipe__name,.pipe__line,.btn,.pin__name,.pin__role,.badge,button', (els) =>
    els.filter((e) => !e.closest('.pin') || e.matches('.pin__name,.pin__role')).map((e) => {
      const clone = e.cloneNode(true);
      clone.querySelectorAll('.tag,.label__sub,.card__tag,.vh,.arrow').forEach((t) => t.remove());
      return clone.textContent.replace(/\s+/g, ' ').trim();
    }),
  );
  // and the name the icon button carries (aria-label, tooltip)
  blocks.push(...(await page.$$eval('.nav__theme', (els) => els.flatMap((e) => [e.getAttribute('aria-label'), e.getAttribute('title')]).filter(Boolean))));
  // names that only exist as attributes: alt text, accessible names
  blocks.push(...(await page.$$eval('main img[alt], main [aria-label]', (els) => els.map((e) => e.getAttribute('alt') ?? e.getAttribute('aria-label')).filter(Boolean))));
  c.blocksChecked = blocks.length;
  // generated names, built from CONTENT-v3's patterns ("Cover of a Bombay Decoded reel, {badge} views", "Play track 1")
  const generated = (b) => /^Cover of (a|the) Bombay Decoded reel/.test(b) || /^Play track \d$/.test(b) || /^Poster of (track \d|“.+”)$/.test(b) || /^\d+$/.test(b);
  c.notInContent = [...new Set(blocks.filter((b) => b && !generated(b) && !content.includes(len(b))))];
  // the other way: strings CONTENT-v3.md gives for the page (bold-labelled values, list points, table cells), on the page
  const pageText = norm(await page.evaluate(() => [document.body.innerText, ...[...document.querySelectorAll('[alt],[aria-label],[title],[data-copied]')].flatMap((e) => [e.getAttribute('alt'), e.getAttribute('aria-label'), e.getAttribute('title'), e.getAttribute('data-copied')])].filter(Boolean).join('\n')));
  const flat = pageText.replace(/\s+/g, ' ');
  const wanted = [];
  let section = '';
  for (const raw of v3md.split('\n')) {
    if (raw.startsWith('## ')) section = raw.slice(3).trim();
    if (!section || section === 'Meta' || section.startsWith('1. Hero')) continue;
    let m;
    if ((m = raw.match(/^\s*- \*\*([^*]+):\*\*\s*(.+)$/))) {
      const label = m[1];
      if (/alt|Media|Card|Titles|Play button|Before|Thread drawing|Links?$|Line 1|Line 2|Badge|Cards|Steps|Figures|Points|Heading|Sub-label|Section label/.test(label) && !/^(Heading|Section label|Sub-label|Line 2)$/.test(label)) continue;
      let v = m[2].replace(/\s+\(.*\)\s*$/, '');
      if (label === 'Line 2') { wanted.push('© 2026 Shubham Potdar'); continue; }
      wanted.push(v);
    } else if ((m = raw.match(/^\s{2,}- (.+)$/))) wanted.push(m[1]);
    else if (/^\| /.test(raw) && !/^\| ?-/.test(raw) && !/^\| (Figure|Organisation|#|Slot) \|/.test(raw)) {
      for (const cell of raw.split('|').slice(1, -1).map((x) => x.trim())) if (cell && !/^`?(reel|rap)-\d/.test(cell) && !/^\d$/.test(cell)) wanted.push(cell);
    }
  }
  c.wanted = wanted.length;
  c.notOnPage = [...new Set(wanted.map((w) => norm(w)).filter((w) => w && !/OWED|CONFIRM|\{|https?:/.test(w) && !flat.includes(w)))];
  c.footer = blocks.find((b) => b.includes('single thread'));
  c.portraitAlt = await page.getAttribute('#portrait', 'aria-label');
  c.altInContent = content.includes(c.portraitAlt);
  const html = await page.content();
  await ctx.close();
  const built = existsSync('dist/index.html') ? readFileSync('dist/index.html', 'utf8') : html;
  c.markersInPage = ['OWED', 'CONFIRM', 'TODO'].filter((m) => built.includes(m));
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
  c.ok = !c.notInContent.length && !c.notOnPage.length && !c.markersInPage.length && !c.phoneLikeStrings.length && !c.pdfInDist.length && !c.referencesToReferenceDir.length && c.altInContent;
  log('content', JSON.stringify({ ok: c.ok, checked: c.blocksChecked, wanted: c.wanted, notInContent: c.notInContent, notOnPage: c.notOnPage, markers: c.markersInPage, alt: c.altInContent, phone: c.phoneLikeStrings, pdf: c.pdfInDist }));
}

// v3 words: the experience is short. At most 340 words (320 until v3.1 added the standout line) in #experience (not counting the pinned bar, which repeats names),
// no point longer than twelve words, and at most 60% of v2's height at each width.
const V2_EXPERIENCE_H = { 1440: 4567, 1024: 4933, 768: 5334, 375: 7700 };
if (run('words')) {
  const r = report.words;
  for (const [w, h] of SIZES) {
    const ctx = await ctxFor(w, h);
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'load' });
    const m = await page.evaluate(() => {
      const ex = document.querySelector('#experience');
      const clone = ex.cloneNode(true);
      clone.querySelectorAll('.pin').forEach((p) => p.remove());
      const words = clone.textContent.trim().split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
      const long = [...document.querySelectorAll('.points li')].map((li) => li.textContent.trim()).filter((t) => t.split(/\s+/).length > 12);
      return { words, long, height: Math.round(ex.getBoundingClientRect().height) };
    });
    m.ratio = +(m.height / V2_EXPERIENCE_H[w]).toFixed(3);
    m.ok = m.words <= 340 && !m.long.length && m.ratio <= 0.6;
    r[`${w}x${h}`] = m;
    log('words', `${w}x${h}`, JSON.stringify(m));
    await ctx.close();
  }
  r.ok = SIZES.every(([w, h]) => r[`${w}x${h}`].ok);
}

// v3 split: full-time jobs are open chapters, internships are small grey cards with one tag each
if (run('split')) {
  const ctx = await ctxFor(1440, 900);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  const r = (report.split = await page.evaluate(() => {
    const clear = (e) => { const c = getComputedStyle(e).backgroundColor; return c === 'rgba(0, 0, 0, 0)' || c === 'transparent'; };
    const warm = getComputedStyle(document.body).getPropertyValue('--paper-warm');
    const probe = document.createElement('div');
    probe.style.background = 'var(--paper-warm)';
    document.body.appendChild(probe);
    const warmRgb = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const roles = [...document.querySelectorAll('#experience .role')];
    const roleCards = roles.filter((r) => !clear(r) || [...r.querySelectorAll('.row, .text')].some((e) => !clear(e))).length;
    const cards = [...document.querySelectorAll('#early .card')].map((c) => ({
      org: c.querySelector('.card__org')?.textContent.trim(),
      fill: getComputedStyle(c).backgroundColor === warmRgb,
      tags: [...c.querySelectorAll('.card__tag')].map((t) => t.textContent.trim()),
    }));
    const rippling = [...document.querySelectorAll('#experience .role')].find((r) => r.querySelector('.company')?.textContent.trim() === 'Rippling');
    return {
      roles: roles.length,
      roleCards,
      cards,
      warm: warm.trim(),
      ripplingCard: cards.some((c) => c.org === 'Rippling'),
      ripplingMeta: rippling?.querySelector('.role__head .meta')?.textContent.replace(/\s+/g, ' ').trim(),
    };
  }));
  r.ok = r.roles === 3 && r.roleCards === 0 && r.cards.length === 3 && r.cards.every((c) => c.fill && c.tags.length === 1 && ['Internship', 'Student role'].includes(c.tags[0])) && r.ripplingCard && /Jun 2020/.test(r.ripplingMeta ?? '');
  log('split', JSON.stringify(r));
  await ctx.close();
}

// v3 rows: a row is never shorter than its drawing. No station's box overlaps any text (or media) outside its own row.
if (run('rows')) {
  for (const [w, h] of SIZES) {
    const ctx = await ctxFor(w, h, { reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const r = (report.rows[`${w}x${h}`] = await page.evaluate((SEL) => {
      const box = (e) => e.getBoundingClientRect();
      const text = [...document.querySelectorAll(SEL)].filter((e) => !e.closest('#nav, .pin')).map((e) => [e, box(e)]).filter(([, b]) => b.width && b.height);
      const hits = [];
      for (const st of document.querySelectorAll('.row > .station')) {
        const sb = box(st);
        const row = st.parentElement;
        for (const [t, tb] of text) {
          if (row.contains(t)) continue;
          if (sb.left < tb.right && sb.right > tb.left && sb.top < tb.bottom && sb.bottom > tb.top) hits.push(`${st.dataset.draw} x ${t.tagName.toLowerCase()} "${t.textContent.trim().slice(0, 30)}"`);
        }
      }
      return { stations: document.querySelectorAll('.row > .station').length, hits };
    }, TEXT_SEL));
    r.ok = !r.hits.length;
    log('rows', `${w}x${h}`, JSON.stringify(r));
    await ctx.close();
  }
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
      if (n === 'plane') await toParked(page);
      else await toDrawing(page, n);
      await life(n, () => page.evaluate((nn) => window.__thread.react(nn), n));
    }
    // v3: the flight, scrolled through by wheel at 4x CPU: every frame's engine work
    const flightY = await page.evaluate(() => {
      const s = window.__thread.segments();
      const p = s.find((x) => x.name === 'plane');
      return p ? p.box.y - innerHeight * 0.5 : null;
    });
    if (flightY !== null) {
      await page.evaluate((y) => scrollTo(0, y), flightY);
      await page.waitForTimeout(150);
      await life('flight', async () => {
        for (let i = 0; i < 16; i++) {
          await page.mouse.wheel(0, 70);
          await page.waitForTimeout(16);
        }
        for (let i = 0; i < 16; i++) {
          await page.mouse.wheel(0, -70);
          await page.waitForTimeout(16);
        }
      });
    }
    stats.lifeMaxMs = Math.max(...Object.values(stats.life).map((x) => x.max));
    p[`${w}x${h} @4x CPU`] = stats;
    log('perf', `${w}x${h}`, JSON.stringify(stats));
    await ctx.close();
  }
  // PLAN-v2.md section 7
  p.budgets = {
    jsGzipOk: p.jsGzipTotal <= 19 * 1024, // v3 (PLAN-v3.md section 14)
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
  const r = (report.washes[`${w}x${h}${sfx(theme)}`] = await page.evaluate((SEL) => {
    const box = (e) => {
      const r = e.getBoundingClientRect();
      return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height };
    };
    const text = [...document.querySelectorAll(SEL)].filter((e) => !e.closest('#nav')).map((e) => [e, box(e)]).filter(([, b]) => b.w && b.h);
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
  }, TEXT_SEL));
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
  const ds = () => page.evaluate(() => [...document.querySelectorAll('#thread .lines path:not(.rider)')].map((p) => p.getAttribute('d')));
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
    if (n === 'plane') await toParked(page);
    else await toDrawing(page, n);
    r.each[n] = await page.evaluate((nn) => {
      const t = window.__thread;
      const i = t.segments().findIndex((x) => x.name === nn);
      const p = document.querySelectorAll('#thread .lines path:not(.rider)')[i];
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
  const dOf = (n) => page.evaluate((nn) => document.querySelectorAll('#thread .lines path:not(.rider)')[window.__thread.segments().findIndex((x) => x.name === nn)].getAttribute('d'), n);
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
  await toParked(page);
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
  const ds = () => page.evaluate(() => [...document.querySelectorAll('#thread .lines path:not(.rider)')].map((p) => p.getAttribute('d')));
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

// Play: while the reader reads, the thread moves a little on its own. With a free run in view and nobody scrolling, some
// line moves within a few seconds; every movement dies away to exactly where scroll put the thread; and with reduced
// motion nothing moves at all.
if (run('play')) {
  for (const [w, h] of [
    [1440, 900],
    [375, 812],
  ]) {
    const r = (report.play[`${w}x${h}`] = {});
    const ctx = await ctxFor(w, h, {}, true);
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'load' });
    await introDone(page);
    const longest = await page.evaluate(() => window.__thread.runs().filter((x) => x.amp).sort((a, b) => b.y1 - b.y0 - (a.y1 - a.y0))[0]);
    await page.evaluate((y) => scrollTo(0, y), Math.max(0, (longest.y0 + longest.y1) / 2 - h / 2));
    await page.waitForTimeout(300);
    await still(page);
    const ds = () => page.evaluate(() => [...document.querySelectorAll('#thread .lines path:not(.rider)')].map((p) => p.getAttribute('d')).join('|'));
    const rest = await ds();
    r.moved = await page.evaluate(
      () =>
        new Promise((done) => {
          const mo = new MutationObserver(() => {
            mo.disconnect();
            done(true);
          });
          mo.observe(document.getElementById('thread'), { attributes: true, subtree: true, attributeFilter: ['d'] });
          setTimeout(() => {
            mo.disconnect();
            done(false);
          }, 8000);
        }),
    );
    await page.evaluate(() => window.__thread.play(false));
    await still(page);
    r.backAtRest = (await ds()) === rest;
    r.valves = (await page.evaluate(() => window.__thread.state())).valves;
    r.ok = r.moved && r.backAtRest && r.valves === 0;
    log('play', `${w}x${h}`, JSON.stringify(r));
    await ctx.close();
  }
  const ctx = await ctxFor(1440, 900, { reducedMotion: 'reduce' }, true);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  report.play.reducedStill = await page.evaluate(
    () =>
      new Promise((done) => {
        let n = 0;
        const mo = new MutationObserver((m) => (n += m.length));
        mo.observe(document.getElementById('thread'), { attributes: true, subtree: true, childList: true });
        setTimeout(() => {
          mo.disconnect();
          done(n === 0);
        }, 7000);
      }),
  );
  log('play', 'reduced motion, nothing moves:', report.play.reducedStill);
  await ctx.close();
}

// v3 sign: the signature is written mid-page while it is on screen. At the first scroll position where it is whole,
// "Let's talk." and the hint under the signature are both inside the viewport (below the nav), at every size.
for (const [w, h] of run('sign') ? SIZES : []) {
  const ctx = await ctxFor(w, h);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await introDone(page);
  const r = (report.sign[`${w}x${h}`] = await page.evaluate(async () => {
    const t = window.__thread;
    const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const b = () => t.segments().find((s) => s.name === 'plane').b;
    let y = Math.max(0, document.querySelector('#contact').getBoundingClientRect().top + scrollY - innerHeight);
    scrollTo(0, y);
    await frame();
    let started = null;
    for (; y < document.documentElement.scrollHeight; y += 4) {
      scrollTo(0, y);
      await frame();
      if (started === null && b() > 0) started = y;
      if (b() >= 1) break;
    }
    const navB = document.querySelector('#nav').getBoundingClientRect().bottom;
    const inView = (sel) => {
      const r = document.querySelector(sel).getBoundingClientRect();
      return r.top >= navB && r.bottom <= innerHeight;
    };
    return { startedAt: started, doneAt: y, scroll: y - started, h2: inView('#contact h2'), hint: inView('.closer__hint') };
  }));
  r.ok = r.h2 && r.hint && r.scroll > 60;
  log('sign', `${w}x${h}`, JSON.stringify(r));
  await ctx.close();
}

// v3 flight: scrub from the parked plane to where it lands, 16px at a time. The plane never comes within 4px of text or
// media, turns less than 25 degrees between steps, and its path keeps 8px from the rest of the thread except where it
// crosses the rail it came down, once. At head 0 the page is exactly the parked signature, before and after the scrub.
for (const [w, h] of run('flight') ? SIZES : []) {
  const ctx = await ctxFor(w, h);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await introDone(page);
  const r = (report.flight[`${w}x${h}`] = await page.evaluate(async (SEL) => {
    const t = window.__thread;
    const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const paths = () => [...document.querySelectorAll('#thread .lines path:not(.rider)')];
    const segs = t.segments();
    const fi = segs.findIndex((x) => x.fly);
    const si = segs.findIndex((x) => x.name === 'plane');
    if (fi < 0) return { error: 'no flight' };
    const sigPath = paths()[si];
    // from where the signature is whole
    let y = Math.max(0, segs[si].box.y - innerHeight);
    scrollTo(0, y);
    await frame();
    for (; t.segments()[si].b < 1; y += 8) { scrollTo(0, y); await frame(); }
    // the last position before take-off
    while (t.segments()[fi].b > 0) { y -= 1; scrollTo(0, y); await frame(); }
    const parkedD = sigPath.getAttribute('d');
    const parkedRider = t.rider();
    const text = [...document.querySelectorAll(SEL)].filter((e) => !e.closest('#nav'));
    const near = [];
    let maxTurn = 0;
    let turnAt = '';
    let lastA = null;
    let steps = 0;
    let start = null;
    for (; y < document.documentElement.scrollHeight; y += 16) {
      scrollTo(0, y);
      await frame();
      const f = t.segments()[fi];
      if (f.b <= 0) continue;
      if (start === null) start = y;
      steps++;
      const rd = t.rider();
      if (rd.shown) {
        const b = rd.box;
        for (const e of text) {
          const q = e.getBoundingClientRect();
          if (!q.width || !q.height) continue;
          if (b.x < q.right + 4 && b.x + b.w > q.left - 4 && b.y < q.bottom + 4 && b.y + b.h > q.top - 4) near.push(`y=${y} rider ${Math.round(b.x)}-${Math.round(b.x + b.w)} text ${Math.round(q.left)}-${Math.round(q.right)} ${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} "${e.textContent.trim().slice(0, 20)}"`);
        }
        const a = Number((rd.transform.match(/rotate\(([-\d.]+)\)/) ?? [])[1]);
        if (lastA !== null) {
          let d = Math.abs(a - lastA) % 360;
          if (d > 180) d = 360 - d;
          if (d > maxTurn) [maxTurn, turnAt] = [d, `y=${y} ${lastA}->${a} at ${rd.transform}`];
        }
        lastA = a;
      } else lastA = null;
      if (f.b >= 1) break;
    }
    const landedAt = y;
    // the flight's path against every other line, measured with the flight whole (the signature cut at the fold)
    const P = paths();
    const fp = P[fi];
    const L = fp.getTotalLength();
    const others = P.filter((_, i) => i !== fi).flatMap((p) => { const out = []; for (let d = 0, n = p.getTotalLength(); d <= n; d += 3) out.push(p.getPointAtLength(d)); return out; });
    let runs = 0;
    let inRun = false;
    let closest = Infinity;
    for (let d = 30; d <= L - 40; d += 3) {
      const q = fp.getPointAtLength(d);
      let m = Infinity;
      for (const o of others) { const dd = Math.hypot(o.x - q.x, o.y - q.y); if (dd < m) m = dd; }
      const close = m < 8;
      if (close && !inRun) runs++;
      if (!close) closest = Math.min(closest, m);
      inRun = close;
    }
    // and home again
    for (let yy = landedAt; yy >= start - 400; yy -= 16) { scrollTo(0, yy); await frame(); }
    const backD = sigPath.getAttribute('d');
    const backRider = t.rider();
    return {
      flightPx: Math.round(L),
      steps,
      start,
      landedAt,
      near: near.slice(0, 6),
      nearCount: near.length,
      maxTurn: +maxTurn.toFixed(1),
      turnAt,
      crossings: runs,
      parked: { riderHidden: !parkedRider.shown, flying: parkedRider.flying },
      back: { sameD: backD === parkedD, riderHidden: !backRider.shown, flying: backRider.flying },
    };
  }, TEXT_SEL));
  r.ok = !r.error && r.nearCount === 0 && r.maxTurn < 25 && r.crossings <= 1 && r.parked.riderHidden && !r.parked.flying && r.back.sameD && r.back.riderHidden && !r.back.flying;
  log('flight', `${w}x${h}`, JSON.stringify(r));
  await ctx.close();
}

// v3 final: at the very bottom, the thread's last drawing (the loose end in the footer) is whole and nothing follows it,
// and the footer gives the thread's length
for (const [w, h] of run('final') ? [[1440, 900], [375, 812]] : []) {
  const ctx = await ctxFor(w, h);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await introDone(page);
  await page.evaluate(async () => {
    for (let y = 0; y <= document.documentElement.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 16)); }
    scrollTo(0, document.documentElement.scrollHeight);
  });
  await page.waitForTimeout(300);
  await still(page);
  const r = (report.final[`${w}x${h}`] = await page.evaluate(() => {
    const segs = window.__thread.segments();
    const last = segs[segs.length - 1];
    const end = segs.findIndex((x) => x.name === 'end');
    return { last: last.name, endIndex: end, segments: segs.length, head: last.b, tail: last.a, length: document.querySelector('.thread-len')?.textContent ?? '' };
  }));
  r.ok = r.last === 'end' && r.endIndex === r.segments - 1 && r.head === 1 && r.tail === 0 && /\d+\.\d m long/.test(r.length);
  log('final', `${w}x${h}`, JSON.stringify(r));
  await ctx.close();
}

// v3.1 pipeline: the content pipeline is compact. How a reel gets made is five cards in one line on wide screens (one
// row, none clipped) and a sideways scroller on phones that holds them all; the fan has three linked cards, the biggest
// in the middle and in front of both others, the other two leaning out (rotated), every cover loaded once in view,
// nothing wider than the screen; and the whole section is at most 1,200px tall on wide screens (1,500 on phones).
for (const [w, h] of run('pipeline') ? SIZES : []) {
  const ctx = await ctxFor(w, h);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await introDone(page);
  await page.evaluate(() => document.querySelector('.fan').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(400);
  await page.evaluate(() => Promise.all([...document.querySelectorAll('.fan img')].map((i) => i.decode().catch(() => {}))));
  const r = (report.pipeline[`${w}x${h}`] = await page.evaluate(() => {
    const steps = [...document.querySelectorAll('.pipe__step')].map((s) => s.getBoundingClientRect());
    const pipe = document.querySelector('.pipe');
    const pr = pipe.getBoundingClientRect();
    const oneLine = new Set(steps.map((s) => Math.round(s.top))).size === 1;
    const inside = steps.every((s) => s.left >= pr.left - 0.5 && s.right <= pr.right + 0.5);
    const scrolls = pipe.scrollWidth > pipe.clientWidth + 1;
    const cards = [...document.querySelectorAll('.fan__card')];
    const box = (e) => e.getBoundingClientRect();
    const center = cards.find((c) => c.classList.contains('fan__card--center'));
    const sides = cards.filter((c) => c !== center);
    const cb = box(center);
    // in front: where the middle card overlaps a side card, the middle card is what is on top
    const front = sides.every((s) => {
      const sb = box(s);
      const x = s.classList.contains('fan__card--left') ? (cb.left + Math.min(sb.right, cb.right)) / 2 : (Math.max(sb.left, cb.left) + cb.right) / 2;
      const y = cb.top + cb.height * 0.6;
      return center.contains(document.elementFromPoint(x, y));
    });
    const leaning = sides.map((s) => new DOMMatrix(getComputedStyle(s).transform).b).map((b) => Math.round((Math.asin(b) * 180) / Math.PI));
    const biggest = center.offsetWidth > Math.max(...sides.map((s) => s.offsetWidth));
    const links = cards.map((c) => c.querySelector('a')?.getAttribute('href') ?? null);
    const loaded = [...document.querySelectorAll('.fan img')].map((i) => i.complete && i.naturalWidth > 0);
    const badges = [...document.querySelectorAll('.fan .badge')].map((b) => {
      const r = b.getBoundingClientRect();
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.badge') === b;
    });
    const spill = Math.round(Math.max(0, ...cards.map((c) => box(c).right)) - document.querySelector('.decoded__intro .text').getBoundingClientRect().right);
    const sec = Math.round(document.querySelector('#decoded').getBoundingClientRect().height);
    return { steps: steps.length, oneLine, inside, scrolls, front, leaning, biggest, links, loaded, badges, spill, docW: document.documentElement.scrollWidth, height: sec };
  }));
  const phone = w < 640;
  r.ok = r.steps === 5 && r.oneLine && (phone ? r.scrolls : r.inside && !r.scrolls) && r.front && r.leaning[0] < -4 && r.leaning[1] > 4 && r.biggest
    && r.links.every((l) => /^https:\/\/www\.instagram\.com\/bombaydecoded_\/reel\//.test(l ?? '')) && r.loaded.every(Boolean) && r.badges.every(Boolean)
    && r.spill <= 0 && r.docW <= w && r.height <= (phone ? 1500 : 1200);
  log('pipeline', `${w}x${h}`, JSON.stringify(r));
  await ctx.close();
}

// v3 video (PLAN-v3.md section 9.1): nothing plays after load; pressing video 1 then video 2 leaves exactly one playing;
// a playing video pauses when scrolled out of view; __thread.active() is false 2.5 s after a video starts; on a phone,
// play goes full screen and leaving it puts the poster back. While the real videos have not arrived, a stand-in clip
// (4 s, silent, 720x1280, made with ffmpeg in a temp folder) is served by the check in their place, and the page's
// disabled buttons are swapped for the ones it renders when a video exists. Nothing is written to public/.
if (run('video')) {
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir, homedir } = await import('node:os');
  const ffmpeg = [process.env.FFMPEG, join(homedir(), '.claude/skills/reel-studio/node_modules/ffmpeg-static/ffmpeg')].find((p) => p && existsSync(p));
  const tmp = mkdtempSync(join(tmpdir(), 'v3-video-'));
  const clip = join(tmp, 'stand-in.mp4');
  const record = JSON.parse(readFileSync('public/v3/media.json', 'utf8'));
  const missing = ['rap-1', 'rap-2'].filter((k) => !record[k]?.video);
  if (missing.length) {
    if (!ffmpeg) throw new Error('video: no ffmpeg for the stand-in clip');
    execFileSync(ffmpeg, ['-y', '-f', 'lavfi', '-i', 'color=c=0x333333:s=720x1280:d=4:r=30', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', '4', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart', clip], { stdio: 'ignore' });
  }
  const standIn = async (ctx) => {
    if (!missing.length) return;
    await ctx.route(/\/v3\/night\/rap-\d\.mp4$/, (route) => route.fulfill({ path: clip, contentType: 'video/mp4' }));
    await ctx.route(url, async (route) => {
      const res = await route.fetch();
      let n = 0;
      const body = (await res.text()).replace(/<button class="track__play track__play--soon"[^>]*>[\s\S]*?<\/button>/g, () => {
        n++;
        return `<button class="track__play" type="button" aria-label="Play track ${n}" data-video="/v3/night/rap-${n}.mp4"><span class="track__tri" aria-hidden="true"></span></button>`;
      });
      await route.fulfill({ response: res, body });
    });
  };
  const playing = (page) => page.evaluate(() => [...document.querySelectorAll('.track__video')].map((v) => !v.paused && !v.ended));
  for (const [w, h] of [[1440, 900], [375, 812]]) {
    const ctx = await ctxFor(w, h);
    await standIn(ctx);
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'load' });
    await introDone(page);
    const k = `${w}x${h}`;
    const v = (report.video[k] = { standIn: missing.length > 0 });
    await page.waitForTimeout(1000);
    v.afterLoad = await page.evaluate(() => [...document.querySelectorAll('video')].filter((x) => !x.paused).length);
    const buttons = page.locator('.track__play[data-video]');
    v.buttons = await buttons.count();
    await page.locator('#night').scrollIntoViewIfNeeded();
    await page.evaluate(() => document.querySelector('.tracks').scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(600);
    await still(page);
    if (w >= 640) {
      await buttons.nth(0).click();
      await page.waitForTimeout(400);
      v.first = await playing(page);
      // the thread's clock stays asleep while a video plays
      await page.waitForTimeout(2100);
      v.threadAsleep = await page.evaluate(() => !window.__thread.active());
      await buttons.nth(1).click();
      await page.waitForTimeout(500);
      v.both = await playing(page);
      v.oneAtATime = v.both.length === 2 && v.both.filter(Boolean).length === 1 && v.both[1] === true;
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(500);
      v.afterScrollAway = await playing(page);
      v.pausedAway = v.afterScrollAway.every((p) => !p);
      v.ok = v.afterLoad === 0 && v.buttons === 2 && v.first.filter(Boolean).length === 1 && v.threadAsleep && v.oneAtATime && v.pausedAway;
    } else {
      await buttons.nth(0).click();
      await page.waitForTimeout(500);
      v.fullscreen = await page.evaluate(() => document.fullscreenElement?.tagName ?? null);
      v.first = await playing(page);
      await page.evaluate(() => document.fullscreenElement && document.exitFullscreen());
      await page.waitForTimeout(500);
      v.afterExit = await page.evaluate(() => ({ videos: document.querySelectorAll('.track__video').length, button: getComputedStyle(document.querySelector('.track__play')).opacity }));
      v.ok = v.afterLoad === 0 && v.buttons === 2 && v.fullscreen === 'VIDEO' && v.first.filter(Boolean).length === 1 && v.afterExit.videos === 0 && v.afterExit.button !== '0';
    }
    log('video', k, JSON.stringify(v));
    await ctx.close();
  }
  rmSync(tmp, { recursive: true, force: true });
}

// v3 media (PLAN-v3.md sections 7.2, 11, 14): every /v3/ file the page uses exists, matches media.json and its limit,
// and has width, height and alt; nothing from /v3/ is fetched before the reader scrolls; the Countersign chip plays the
// loop once and the still comes back. --ship (11.4): no placeholder among the slots the page shows, both rap videos
// present if By night is shown, and no OWED in the built page.
if (run('media')) {
  const m = report.media;
  const { SLOTS } = await import('./slots.mjs');
  const sharp = (await import('sharp')).default;
  const record = JSON.parse(readFileSync('public/v3/media.json', 'utf8'));
  const html = readFileSync('dist/index.html', 'utf8');
  const used = [...new Set([...html.matchAll(/\/v3\/([\w/.-]+\.(?:webp|mp4))/g)].map((x) => x[1]))];
  m.used = used;
  m.files = [];
  for (const file of used) {
    const p = join('public/v3', file);
    const [name, s] = Object.entries(SLOTS).find(([, s]) => [s.file, s.poster, s.loop, s.video].includes(file)) ?? [];
    const row = { file, slot: name, exists: existsSync(p) };
    if (row.exists && s) {
      row.kb = Math.round(statSync(p).size / 1024);
      const isLoop = file === s.loop;
      const isVideo = file === s.video;
      row.limit = isLoop ? s.loopKb : isVideo ? s.videoKb : s.kb;
      if (!isLoop && !isVideo) {
        const meta = await sharp(p).metadata();
        row.size = `${meta.width}x${meta.height}`;
        row.match = meta.width === s.w && meta.height === s.h && record[name]?.w === s.w && record[name]?.h === s.h;
      } else row.match = isLoop ? record[name]?.loop === file : record[name]?.video === file;
      row.ok = row.kb <= row.limit && row.match;
    }
    m.files.push(row);
  }
  const total = readdirSync('public/v3', { recursive: true }).filter((f) => !/\.mp4$/.test(f)).map((f) => join('public/v3', f)).filter((f) => statSync(f).isFile()).reduce((a, f) => a + statSync(f).size, 0);
  // (v3.1: the pictures, which load as the page is read; each loop and video has its own limit and loads only when pressed)
  m.publicV3KB = Math.round(total / 1024);
  m.placeholders = Object.entries(record).filter(([, v]) => v.placeholder).map(([k]) => k);
  for (const [w, h] of [[1440, 900], [375, 812]]) {
    const ctx = await ctxFor(w, h);
    const page = await ctx.newPage();
    const early = [];
    page.on('request', (r) => r.url().includes('/v3/') && early.push(r.url().replace(/^.*\/v3\//, '')));
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(2000);
    const k = `${w}x${h}`;
    const v = (m[k] = { requestsAtTop: early.slice() });
    v.tags = await page.evaluate(() =>
      [...document.querySelectorAll('img[src*="/v3/"]')].map((i) => ({ src: i.getAttribute('src'), w: i.getAttribute('width'), h: i.getAttribute('height'), lazy: i.loading === 'lazy',
        // a thumbnail's picture is decoration: its button carries the name
        alt: i.closest('.shots__thumb') ? i.getAttribute('alt') === '' && !!i.closest('.shots__thumb').getAttribute('aria-label') : !!i.getAttribute('alt')?.trim() })),
    );
    v.tagsOk = v.tags.length > 0 && v.tags.every((t) => t.w && t.h && t.alt && t.lazy);
    v.shiftFrames = await page.evaluate(() => [...document.querySelectorAll('.media')].filter((f) => !f.hidden && getComputedStyle(f).aspectRatio !== 'auto').every((f) => Math.abs(f.offsetWidth / f.offsetHeight - (getComputedStyle(f).aspectRatio.split('/').map(Number).reduce((a, b) => a / b))) < 0.02));
    // the chip: press it, play the loop (fast), and see the still come back
    const chip = page.locator('.media__play').first();
    if (await chip.count()) {
      await chip.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await chip.click();
      const played = await page.evaluate(async () => {
        const frame = document.querySelector('.media__play').parentElement;
        const v = frame.querySelector('video');
        if (!v) return { video: false };
        const info = { video: true, loopAttr: v.loop, muted: v.muted, autoplayBefore: false, ends: 0 };
        v.addEventListener('ended', () => info.ends++);
        v.playbackRate = 8;
        const t0 = performance.now();
        await new Promise((r) => { const tick = () => (!frame.querySelector('video') || performance.now() - t0 > 6000 ? r() : setTimeout(tick, 50)); tick(); });
        await new Promise((r) => setTimeout(r, 500));
        info.removed = !frame.querySelector('video');
        info.stillShown = getComputedStyle(frame.querySelector('img')).visibility !== 'hidden' && !!frame.querySelector('img').complete;
        info.chipBack = getComputedStyle(frame.querySelector('.media__play')).opacity === '1';
        info.ms = Math.round(performance.now() - t0);
        return info;
      });
      v.chip = played;
      v.chipOk = played.video && !played.loopAttr && played.muted && played.ends === 1 && played.removed && played.stillShown && played.chipBack;
    } else v.chipOk = false;
    // v3.1: a thumbnail shows its screenshot in the frame, alone, and the strip marks it
    v.shots = await page.evaluate(async () => {
      const g = document.querySelector('.shots');
      if (!g) return { none: true, ok: true };
      const thumbs = g.querySelectorAll('.shots__thumb');
      thumbs[2].click();
      await new Promise((r) => setTimeout(r, 400));
      const shown = [...g.querySelectorAll('.shots__frame > .media')].map((m) => !m.hidden);
      const img = g.querySelectorAll('.shots__frame > .media')[2].querySelector('img');
      await img.decode().catch(() => {});
      const res = { shown, pressed: [...thumbs].map((t) => t.getAttribute('aria-pressed')), loaded: img.complete && img.naturalWidth > 0 };
      thumbs[0].click();
      res.ok = shown.filter(Boolean).length === 1 && shown[2] && res.pressed[2] === 'true' && res.pressed.filter((p) => p === 'true').length === 1 && res.loaded;
      return res;
    });
    v.ok = v.requestsAtTop.length === 0 && v.tagsOk && v.shiftFrames && v.chipOk && v.shots.ok;
    await ctx.close();
  }
  m.ok = m.files.every((f) => f.exists && f.ok !== false) && m.publicV3KB < 1024 && m['1440x900'].ok && m['375x812'].ok;
  if (process.argv.includes('--ship')) {
    const shownSlots = Object.entries(SLOTS).filter(([, s]) => used.includes(s.file ?? s.poster)).map(([k]) => k);
    const nightShown = /night\/rap-\d\.webp/.test(html);
    m.ship = {
      placeholdersShown: shownSlots.filter((k) => record[k]?.placeholder),
      rapVideosMissing: nightShown ? ['rap-1', 'rap-2'].filter((k) => !record[k]?.video || !existsSync(join('public/v3', record[k].video))) : [],
      owed: /OWED/.test(html),
    };
    m.ship.ok = m.ship.placeholdersShown.length === 0 && m.ship.rapVideosMissing.length === 0 && !m.ship.owed;
    m.ok = m.ok && m.ship.ok;
  }
  log('media', JSON.stringify(m));
  if (!m.ok && process.argv.includes('--ship')) process.exitCode = 1;
}

// v3 frozen (replaces v2's v1 key): v1 and v2 are kept. Both tags resolve, both frozen copies are byte-for-byte what
// they were, main has not moved (it is v2, the live site), and nothing of v3 was pushed.
if (run('frozen')) {
  const v = report.frozen;
  const ref = (p) => (existsSync(`.git/${p}`) ? readFileSync(`.git/${p}`, 'utf8').trim() : (readFileSync('.git/packed-refs', 'utf8').match(new RegExp(`^([0-9a-f]{40}) ${p}$`, 'm')) ?? [])[1]);
  const hash = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
  v.v1Tag = ref('refs/tags/v1.0');
  v.v2Tag = ref('refs/tags/v2.0');
  v.main = ref('refs/heads/main');
  v.originMain = ref('refs/remotes/origin/main');
  v.pushedV3 = existsSync('.git/refs/remotes/origin/v3');
  v.v1Hash = hash('versions/v1/site/index.html');
  v.v2Hash = hash('versions/v2/site/index.html');
  v.ok =
    !!v.v1Tag?.startsWith('4f6cd62') && !!v.v2Tag?.startsWith('2666ac5') &&
    v.v1Hash.startsWith('ce670537ea5f5bfc') && v.v2Hash.startsWith('fb2de70bd7d17236') &&
    !!v.main?.startsWith('70344e7') && v.originMain === v.main && !v.pushedV3;
  log('frozen', JSON.stringify(v));
}

await browser.close();
if (only === 'all') writeFileSync('checks/report.json', JSON.stringify(report, null, 2));
log('report written to checks/report.json');
