// Full-page screenshot cut into slices (dev tool). node scripts/slices.mjs <url> <prefix> <w>x<h> [sliceH] [dpr] [--wait=ms] [--reduced] [--js=off] [--dark]
setTimeout(() => { console.log('timeout'); process.exit(2); }, Number(process.env.TIMEOUT ?? 100000)).unref();
import { chromium } from 'playwright-core';
const [url, prefix, size, sliceArg, dprArg] = process.argv.slice(2);
const flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const [w, h] = size.split('x').map(Number);
const sliceH = Number(sliceArg && !sliceArg.startsWith('--') ? sliceArg : 1600);
const dpr = Number(dprArg && !dprArg.startsWith('--') ? dprArg : 1);
const waitFlag = flags.find((f) => f.startsWith('--wait='));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 640, hasTouch: w < 640,
  reducedMotion: flags.includes('--reduced') ? 'reduce' : 'no-preference', javaScriptEnabled: !flags.includes('--js=off'),
  colorScheme: flags.includes('--dark') ? 'dark' : 'light' });
await ctx.addInitScript(() => (window.__threadPlay = false)); // a still thread: no play
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
page.on('console', (m) => m.type() === 'error' && console.log('[console]', m.text()));
await page.goto(url, { waitUntil: 'load', timeout: 30000 });
await page.waitForTimeout(waitFlag ? Number(waitFlag.slice(7)) : 800);
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0, i = 0; y < H; y += sliceH, i++) {
  const file = `${prefix}-${w}-${String(i).padStart(2, '0')}.png`;
  await page.screenshot({ path: file, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(sliceH, H - y) } });
  console.log(file, y);
}
console.log('height', H);
await browser.close();
