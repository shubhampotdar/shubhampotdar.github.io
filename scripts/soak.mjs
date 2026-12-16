// Soak test: the "still at rest" and "there and back" flows of scripts/check.mjs, over and over, to catch a clock that
// does not stop. Every page error is kept, and whenever the page fails to go still the engine's own account of what is
// keeping it awake (__thread.state()) is printed.
//   node scripts/soak.mjs [url=http://localhost:4331/] [rounds=30] [sizes=1440,375] [cpu=1,4]
// Prints one line per round and a summary; exits 1 if anything stalled or threw.
import { chromium } from 'playwright-core';

const [url = 'http://localhost:4331/', roundsArg = '30', sizesArg = '1440,375', cpuArg = '1,4'] = process.argv.slice(2);
const ROUNDS = Number(roundsArg);
const SIZES = sizesArg.split(',').map((w) => [Number(w), Number(w) < 640 ? 812 : 900]);
const CPUS = cpuArg.split(',').map(Number);
const REACTIONS = ['coin', 'table', 'laptop', 'padlock', 'globe', 'trophy', 'blocks', 'cup', 'cap', 'plane'];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const stalls = [];
const errors = [];
let runs = 0;

async function round(w, h, cpu, i) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 640, hasTouch: w < 640 });
  await ctx.addInitScript(() => (window.__threadPlay = false)); // a still thread: no play
  const page = await ctx.newPage();
  const tag = `${w}px cpu${cpu}x #${i}`;
  page.on('pageerror', (e) => errors.push(`${tag}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${tag}: ${m.text()}`));
  if (cpu > 1) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  }
  const still = async (where) => {
    try {
      await page.waitForFunction(() => !window.__thread.active(), null, { timeout: 15000 });
      return true;
    } catch {
      stalls.push({ tag, where, state: await page.evaluate(() => window.__thread.state?.() ?? null).catch(() => 'n/a') });
      console.log(`  STALL ${tag} at ${where}: ${JSON.stringify(stalls[stalls.length - 1].state)}`);
      return false;
    }
  };
  const toDrawing = async (n) => {
    await page.evaluate((nn) => {
      const s = window.__thread.segments().find((x) => x.name === nn);
      scrollTo(0, s.box.y + s.box.h / 2 - innerHeight * 0.45);
    }, n);
    await page.waitForTimeout(120);
    return still(`toDrawing ${n}`);
  };
  try {
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__thread?.introDone(), null, { timeout: 20000 });
    // rest: a scroll, then the reader doing everything at once
    await page.mouse.move(w / 2, h / 2);
    for (let k = 0; k < 12; k++) {
      await page.mouse.wheel(0, 160);
      await page.waitForTimeout(30);
    }
    await page.waitForTimeout(2500);
    await still('after scroll');
    if (await toDrawing('trophy')) {
      for (let k = 0; k < 6; k++) {
        await page.mouse.wheel(0, k < 3 ? 140 : -140);
        await page.waitForTimeout(16);
      }
      await page.evaluate(() => {
        const t = window.__thread;
        const run = t.runs().find((x) => x.amp && x.y0 < scrollY + innerHeight && x.y1 > scrollY);
        if (run) t.pluck((Math.max(run.y0, scrollY) + Math.min(run.y1, scrollY + innerHeight)) / 2, 14);
        t.react('trophy');
      });
      await page.waitForTimeout(2500);
      await still('after life');
    }
    // there and back, with the clock in hand
    for (const n of REACTIONS) {
      if (!(await toDrawing(n))) break;
      const back = await page.evaluate((nn) => {
        const t = window.__thread;
        const p = document.querySelectorAll('#thread .lines path:not(.rider)')[t.segments().findIndex((x) => x.name === nn)];
        const before = p.getAttribute('d');
        t.freeze(true);
        t.react(nn);
        for (let k = 0; k < 25; k++) t.advance(50);
        const ok = p.getAttribute('d') === before;
        t.freeze(false);
        return ok;
      }, n);
      if (!back) errors.push(`${tag}: ${n} not back at rest`);
    }
    // and in real time, by hover or tap
    if (await toDrawing('coin')) {
      const c = await page.evaluate(() => {
        const b = window.__thread.segments().find((x) => x.name === 'coin').box;
        return { x: b.x + b.w / 2, y: b.y + b.h / 2 - scrollY };
      });
      if (w >= 640) {
        await page.mouse.move(c.x - 300, c.y);
        await page.mouse.move(c.x, c.y, { steps: 3 });
      } else await page.touchscreen.tap(c.x, c.y);
      await page.waitForTimeout(1500);
      await still('after hover');
    }
  } catch (e) {
    errors.push(`${tag}: ${e.message.split('\n')[0]}`);
  }
  runs++;
  await ctx.close();
}

const t0 = Date.now();
for (let i = 1; i <= ROUNDS; i++) {
  for (const [w, h] of SIZES) for (const cpu of CPUS) await round(w, h, cpu, i);
  console.log(`round ${i}/${ROUNDS}: ${stalls.length} stalls, ${errors.length} errors, ${Math.round((Date.now() - t0) / 1000)}s`);
}
await browser.close();
console.log(JSON.stringify({ runs, stalls: stalls.length, errors: errors.length }));
for (const e of errors.slice(0, 20)) console.log('  error', e);
process.exit(stalls.length || errors.length ? 1 : 0);
