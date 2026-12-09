// Screenshot helper (dev tool). node scripts/shoot.mjs <url> <outPrefix> [widths=1440x900,1024x768,768x1024,375x812] [--full] [--at=0,0.5] [--js=off] [--reduced]
setTimeout(() => { console.log('timeout'); process.exit(2); }, Number(process.env.TIMEOUT ?? 100000)).unref();
import { chromium } from 'playwright-core';

const [url, prefix, sizesArg] = process.argv.slice(2);
const flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const full = flags.includes('--full');
const reduced = flags.includes('--reduced');
const jsOff = flags.includes('--js=off');
const atFlag = flags.find((f) => f.startsWith('--at='));
const ats = atFlag ? atFlag.slice(5).split(',').map(Number) : [0];
const waitFlag = flags.find((f) => f.startsWith('--wait='));
const wait = waitFlag ? Number(waitFlag.slice(7)) : 3400;
const sizes = (sizesArg && !sizesArg.startsWith('--') ? sizesArg : '1440x900,1024x768,768x1024,375x812')
  .split(',')
  .map((s) => s.split('x').map(Number));

const browser = await chromium.launch({ channel: 'chrome', headless: true });
for (const [w, h] of sizes) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 2,
    javaScriptEnabled: !jsOff,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
    isMobile: w < 640,
    hasTouch: w < 640,
  });
  await ctx.addInitScript(() => (window.__threadPlay = false)); // a still thread: no play
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && console.log(`[console ${w}] ${m.text()}`));
  page.on('pageerror', (e) => console.log(`[pageerror ${w}] ${e.message}`));
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(wait);
  for (const at of ats) {
    if (at !== 0 || ats.length > 1) {
      const y = at <= 1 ? await page.evaluate((f) => f * (document.documentElement.scrollHeight - innerHeight), at) : at;
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(250);
    }
    const file = `${prefix}-${w}${ats.length > 1 || at ? '-at' + at : ''}.png`;
    await page.screenshot({ path: file, fullPage: full, scale: "css" });
    console.log(file);
  }
  await ctx.close();
}
await browser.close();
