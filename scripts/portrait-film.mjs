// Film strips of the portrait (dev tool): the draw-in over time and the unravel over scroll, at device scale 2,
// cropped close on #portrait, plus one strip image per film for quick review.
//   node scripts/portrait-film.mjs <label> [url=http://localhost:4330/]
// Writes checks/portrait/<label>/<w>-intro-<ms>.png, <w>-unravel-<k>.png and <w>-{intro,unravel}-strip.png.
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

setTimeout(() => {
  console.log('portrait-film: timeout');
  process.exit(2);
}, 300000).unref();

const label = process.argv[2] ?? 'now';
const url = process.argv[3] ?? 'http://localhost:4330/';
const dir = `checks/portrait/${label}`;
mkdirSync(dir, { recursive: true });
const SIZES = [
  [1440, 900],
  [375, 812],
];
// scroll positions for the unravel, as fractions of the viewport height (the portrait is gone by 0.62)
const UNRAVEL = [0.02, 0.06, 0.1, 0.16, 0.22, 0.28, 0.31, 0.36, 0.42, 0.48, 0.54, 0.6];
const INTRO = [150, 400, 650, 900, 1150, 1400, 1650, 1900, 2150, 2400, 2650, 3000];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const strips = [];
for (const [w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 640, hasTouch: w < 640 });
  await ctx.addInitScript(() => (window.__threadPlay = false)); // a still thread: no play
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));

  // draw-in: frames at fixed times after the engine starts
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__thread);
  const t0 = Date.now();
  const introFiles = [];
  for (const t of INTRO) {
    const wait = t - (Date.now() - t0);
    if (wait > 0) await page.waitForTimeout(wait);
    const f = `${dir}/${w}-intro-${String(t).padStart(4, '0')}.png`;
    await page.locator('#portrait').screenshot({ path: f });
    introFiles.push(f);
  }

  // unravel: the portrait's document box stays put, so crop the same document rect at each scroll position
  await page.waitForTimeout(800);
  const box = await page.evaluate(() => {
    const r = document.getElementById('portrait').getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  });
  const unravelFiles = [];
  for (const [k, f] of UNRAVEL.entries()) {
    await page.evaluate((y) => scrollTo(0, y), Math.round(f * h));
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const file = `${dir}/${w}-unravel-${String(k).padStart(2, '0')}.png`;
    // clip in page coordinates (fullPage) so the crop is the portrait's box even where it has scrolled under the nav
    await page.screenshot({ path: file, fullPage: true, clip: { x: box.x, y: box.y, width: box.w, height: box.h + 24 } });
    unravelFiles.push(file);
  }
  strips.push({ name: `${w}-intro`, files: introFiles, labels: INTRO.map((t) => `${t} ms`) });
  strips.push({ name: `${w}-unravel`, files: unravelFiles, labels: UNRAVEL.map((f) => `${f} vh`) });
  await ctx.close();
}

// strips: frames in a grid, 4 across, each labelled
for (const s of strips) {
  const html = `<!doctype html><body style="margin:0;background:#e5e5e5;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px">${s.files
    .map((f, i) => `<figure style="margin:0;background:#fff;position:relative"><img src="file://${resolve(f)}" style="display:block;width:100%"><figcaption style="position:absolute;left:6px;top:4px;font:12px sans-serif;color:#c00">${s.labels[i]}</figcaption></figure>`)
    .join('')}</body>`;
  const tmp = resolve(`${dir}/_${s.name}.html`);
  writeFileSync(tmp, html);
  const page = await browser.newPage({ viewport: { width: 1600, height: 400 } });
  await page.goto('file://' + tmp);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${dir}/${s.name}-strip.png`, fullPage: true });
  await page.close();
  console.log(`${dir}/${s.name}-strip.png`);
}
await browser.close();
