// Draw the 1200x630 link preview from the dev-only page src/pages/og.astro into public/og.png.
// node scripts/og.mjs [url] [out]   (url defaults to the dev server, http://localhost:4321/og)
setTimeout(() => { console.log('timeout'); process.exit(2); }, 60000).unref();
import { chromium } from 'playwright-core';
const url = process.argv[2] ?? 'http://localhost:4321/og';
const out = process.argv[3] ?? 'public/og.png';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } });
console.log('wrote', out);
await browser.close();
