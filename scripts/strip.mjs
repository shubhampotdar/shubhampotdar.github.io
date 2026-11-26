// Compose a strip of screenshot crops side by side (dev tool). node scripts/strip.mjs <out.png> <x> <w> <files...>
setTimeout(() => process.exit(2), 60000).unref();
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
const [outFile, x, w, ...files] = process.argv.slice(2);
const html = `<!doctype html><body style="margin:0;display:flex;gap:6px;background:#ddd">${files
  .map((f) => `<div style="width:${w}px;height:900px;overflow:hidden;position:relative;background:#fff"><img src="file://${resolve(f)}" style="position:absolute;left:-${x}px;top:0"><span style="position:absolute;left:4px;bottom:4px;font:11px sans-serif;color:#c00">${basename(f).replace(/\D+/g, ' ').trim()}</span></div>`)
  .join('')}</body>`;
const tmp = resolve('checks/_strip.html');
writeFileSync(tmp, html);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: files.length * (Number(w) + 6), height: 900 } });
await page.goto('file://' + tmp);
await page.waitForTimeout(500);
await page.screenshot({ path: outFile });
await browser.close();
console.log(outFile);
