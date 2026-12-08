// Contact sheet of all ten drawings with their washes, at the three sizes each slot has (desktop, tablet, phone).
// Needs the dev server (npm run dev): node scripts/wash-sheet.mjs [out=checks/v2/washes.png] [dpr=2] [light|dark]
setTimeout(() => process.exit(2), 90000).unref();
import { chromium } from 'playwright-core';
const out = process.argv[2] ?? 'checks/v2/washes.png';
const dpr = Number(process.argv[3] ?? 2);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: dpr, colorScheme: process.argv[4] === 'dark' ? 'dark' : 'light' });
for (let i = 0; i < 4; i++) {
  try {
    await page.goto('http://localhost:4321/drawings', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(2000);
    if ((await page.evaluate(() => document.querySelectorAll('.cell svg path').length)) > 0) break;
  } catch {}
}
await page.locator('.sheet').screenshot({ path: out });
console.log(out);
await browser.close();
