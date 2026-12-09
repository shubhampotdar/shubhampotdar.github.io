// Screenshot every station at rest (its centre at 45% of the viewport) plus hero and closer (dev tool).
setTimeout(() => { console.log('timeout'); process.exit(2); }, Number(process.env.TIMEOUT ?? 100000)).unref();
// node scripts/stations.mjs <url> <prefix> [sizes] [--reduced]
import { chromium } from 'playwright-core';
const [url, prefix, sizesArg] = process.argv.slice(2);
const reduced = process.argv.includes('--reduced');
const sizes = (sizesArg && !sizesArg.startsWith('--') ? sizesArg : '1440x900,1024x768,768x1024,375x812').split(',').map((s) => s.split('x').map(Number));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
for (const [w, h] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 640, hasTouch: w < 640, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => (window.__threadPlay = false)); // a still thread: no play
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => m.type() === 'error' && console.log('[console]', m.text()));
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(3600);
  await page.screenshot({ path: `${prefix}-${w}-0hero.png` });
  const names = await page.$$eval('[data-draw]', (els) => els.map((e) => e.dataset.draw));
  for (const [i, n] of names.entries()) {
    await page.evaluate((i) => {
      const el = document.querySelectorAll('[data-draw]')[i];
      const r = el.getBoundingClientRect();
      scrollTo(0, Math.min(r.top + scrollY + r.height / 2 - innerHeight * 0.45, document.documentElement.scrollHeight - innerHeight));
    }, i);
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${prefix}-${w}-${i + 1}${n}.png` });
  }
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${prefix}-${w}-zend.png` });
  console.log(w, 'done');
  await ctx.close();
}
await browser.close();
