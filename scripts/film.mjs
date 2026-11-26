// Filmstrips (dev tool): the intro over time, and a scrub through one stretch of the page.
// node scripts/film.mjs <url> <w>x<h> intro
// node scripts/film.mjs <url> <w>x<h> scroll <fromPx> <toPx> <stepPx>
setTimeout(() => process.exit(2), Number(process.env.TIMEOUT ?? 120000)).unref();
import { chromium } from 'playwright-core';

const [url, size, mode, a, b, c] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 640, hasTouch: w < 640 });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(url, { waitUntil: 'load' });
if (mode === 'intro') {
  const t0 = Date.now();
  for (const t of [250, 700, 1200, 1700, 2200, 2700, 3200]) {
    await page.waitForTimeout(Math.max(0, t - (Date.now() - t0)));
    await page.screenshot({ path: `checks/film-intro-${w}-${t}.png` });
  }
} else {
  await page.waitForTimeout(3400);
  for (let y = Number(a); y <= Number(b); y += Number(c)) {
    await page.evaluate((yy) => scrollTo(0, yy), y);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.screenshot({ path: `checks/film-scroll-${w}-${String(y).padStart(5, '0')}.png` });
  }
}
console.log('done');
await browser.close();
