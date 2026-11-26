// Screenshot rows of the drawings contact sheet (dev tool). node scripts/sheet.mjs [names,comma] [dpr]
setTimeout(() => { console.log('timeout'); process.exit(2); }, Number(process.env.TIMEOUT ?? 100000)).unref();
import { chromium } from 'playwright-core';
const names = (process.argv[2] ?? 'coin,table,laptop,padlock,globe,trophy,blocks,cup,cap,plane').split(',');
const dpr = Number(process.argv[3] ?? 2);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: dpr });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
for (let attempt = 0; attempt < 4; attempt++) {
  try {
    await page.goto('http://localhost:4321/drawings', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(2500);
    if ((await page.evaluate(() => document.querySelectorAll('.cell svg path').length)) > 0) break;
  } catch (e) {
    console.log('retry', attempt, e.message.split('\n')[0]);
    await page.waitForTimeout(1500);
  }
}
await page.waitForTimeout(500);
for (const n of names) {
  const file = `checks/d-${n}.png`;
  await page.locator(`.r[data-name="${n}"]`).screenshot({ path: file, timeout: 8000 });
  console.log(file);
}
await browser.close();
