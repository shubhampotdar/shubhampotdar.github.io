// Close-up screenshots of page regions at DPR 3, everything drawn (dev tool). node scripts/clips.mjs <url> <prefix> <w>x<h> x,y,w,h ...
setTimeout(() => { console.log('timeout'); process.exit(2); }, 90000).unref();
import { chromium } from 'playwright-core';
const [url, out, size, ...boxes] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, isMobile: w < 640, hasTouch: w < 640, reducedMotion: 'reduce' });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(1500);
let i = 0;
for (const b of boxes) {
  const [x, y, cw, ch] = b.split(',').map(Number);
  await page.screenshot({ path: `${out}-${i++}.png`, fullPage: true, clip: { x, y, width: cw, height: ch } });
}
await browser.close();
