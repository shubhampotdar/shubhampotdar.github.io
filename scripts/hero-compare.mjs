// The hero of v1 (4330) beside v2 (4331, or the url given) at 1440x900 and 375x812, after the draw-in (dev tool).
//   node scripts/hero-compare.mjs [v2url] [out=checks/v2/hero-compare]
setTimeout(() => process.exit(2), 120000).unref();
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const v2 = process.argv[2] ?? 'http://localhost:4331/';
const out = process.argv[3] ?? 'checks/v2/hero-compare';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
for (const [w, h] of [
  [1440, 900],
  [375, 812],
]) {
  const files = [];
  for (const [label, url] of [
    ['v1', 'http://localhost:4330/'],
    ['v2', v2],
  ]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 640, hasTouch: w < 640 });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(3800);
    const f = `${out}-${w}-${label}.png`;
    await page.screenshot({ path: f });
    files.push([label, f]);
    await page.close();
  }
  const html = `<!doctype html><body style="margin:0;display:flex;gap:16px;background:#e4e4e4;padding:16px;font:600 14px sans-serif">${files
    .map(([l, f]) => `<figure style="margin:0"><figcaption style="margin-bottom:6px">${l}</figcaption><img src="file://${resolve(f)}" style="width:${w}px;display:block;background:#fff"></figure>`)
    .join('')}</body>`;
  writeFileSync(resolve(`${out}-${w}.html`), html);
  const p = await browser.newPage({ viewport: { width: w * 2 + 48, height: h + 60 }, deviceScaleFactor: 1 });
  await p.goto('file://' + resolve(`${out}-${w}.html`));
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}-${w}.png`, fullPage: true });
  await p.close();
  console.log(`${out}-${w}.png`);
}
await browser.close();
