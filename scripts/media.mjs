// Put a real file into a v3 slot (PLAN-v3.md section 11.2). No code changes: the page reads public/v3/media.json.
//   node scripts/media.mjs <source> <slot> [--focus=top|center]
// Image: cover-cropped to the slot's shape, resized, WebP from quality 80 down by 4 until under the slot's limit (fails
// below 60). Metadata is dropped (phone pictures can carry a location). Video: transcoded with ffmpeg (FFMPEG, or the
// one inside the reel-studio skill) to H.264 + AAC with +faststart, CRF 26, then 28, then 30 if it is over the limit;
// without ffmpeg it is copied only if Chrome says it already fits. For rap-N, the frame at 1.0 s becomes the poster
// unless a real poster is already there. Always finishes by rewriting media.json, with the slot marked real.
import sharp from 'sharp';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { DIR, SLOTS, imageOf } from './slots.mjs';
import { record } from './placeholders.mjs';

const [src, slot] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const focusArg = (process.argv.find((a) => a.startsWith('--focus=')) ?? '--focus=center').slice(8);
const s = SLOTS[slot];
if (!src || !s || !existsSync(src)) {
  console.error(`usage: node scripts/media.mjs <source> <slot>   slots: ${Object.keys(SLOTS).join(', ')}`);
  process.exit(1);
}
const recordPath = join(DIR, 'media.json');
const rec = existsSync(recordPath) ? JSON.parse(readFileSync(recordPath, 'utf8')) : {};
const isVideo = /\.(mp4|mov|m4v|webm|mkv)$/i.test(src);
const ffmpeg = [process.env.FFMPEG, join(homedir(), '.claude/skills/reel-studio/node_modules/ffmpeg-static/ffmpeg')].find((p) => p && existsSync(p));

async function writeImage(input, out, w, h, limitKb, position = 'centre') {
  mkdirSync(dirname(out), { recursive: true });
  for (let q = 80; q >= 60; q -= 4) {
    const buf = await sharp(input).rotate().resize(w, h, { fit: 'cover', position }).webp({ quality: q }).toBuffer();
    if (buf.length <= limitKb * 1024) {
      writeFileSync(out, buf);
      console.log(`${out}  ${w}x${h}  q${q}  ${(buf.length / 1024).toFixed(0)} KB`);
      return;
    }
  }
  throw new Error(`${out}: still over ${limitKb} KB at quality 60`);
}

const position = focusArg === 'top' ? 'north' : 'centre';
if (!isVideo) {
  await writeImage(src, join(DIR, imageOf(s)), s.w, s.h, s.kb, position);
  rec[slot] = { ...(rec[slot] ?? {}), placeholder: false };
} else {
  const target = s.video ?? s.loop;
  const limit = s.videoKb ?? s.loopKb;
  if (!target) throw new Error(`${slot} takes no video`);
  const out = join(DIR, target);
  mkdirSync(dirname(out), { recursive: true });
  if (ffmpeg) {
    let done = false;
    for (const crf of [26, 28, 30]) {
      const audio = s.video ? ['-c:a', 'aac', '-b:a', '128k'] : ['-an'];
      execFileSync(ffmpeg, ['-y', '-i', src, '-vf', `scale=${s.video ? 720 : s.w}:-2`, '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', String(crf), '-preset', 'slow', ...audio, '-movflags', '+faststart', '-map_metadata', '-1', out], { stdio: 'ignore' });
      const kb = statSync(out).size / 1024;
      console.log(`${out}  crf ${crf}  ${kb.toFixed(0)} KB (limit ${limit})`);
      if (kb <= limit) {
        done = true;
        break;
      }
    }
    if (!done) {
      rmSync(out);
      throw new Error(`${out}: over ${limit} KB even at CRF 30`);
    }
    if (s.poster && (rec[slot]?.placeholder ?? true)) {
      const tmp = mkdtempSync(join(tmpdir(), 'poster-'));
      const frame = join(tmp, 'f.png');
      execFileSync(ffmpeg, ['-y', '-ss', '1.0', '-i', out, '-frames:v', '1', frame], { stdio: 'ignore' });
      await writeImage(frame, join(DIR, s.poster), s.w, s.h, s.kb);
      rmSync(tmp, { recursive: true, force: true });
      rec[slot] = { ...(rec[slot] ?? {}), placeholder: false };
    }
  } else {
    // no ffmpeg: ask Chrome what the file is, and copy it only if it already fits
    const { chromium } = await import('playwright-core');
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    const page = await browser.newPage();
    await page.goto('about:blank');
    const info = await page.evaluate(async (u) => {
      const v = document.createElement('video');
      v.src = u;
      await new Promise((r, j) => ((v.onloadedmetadata = r), (v.onerror = j)));
      return { w: v.videoWidth, h: v.videoHeight, d: v.duration };
    }, 'file://' + resolve(src));
    await browser.close();
    const kb = statSync(src).size / 1024;
    console.log(`no ffmpeg: ${JSON.stringify(info)} ${kb.toFixed(0)} KB`);
    if (extname(src).toLowerCase() !== '.mp4' || kb > limit) throw new Error('without ffmpeg the file must already be an MP4 under the limit');
    copyFileSync(src, out);
  }
}
const next = record(rec);
next[slot].placeholder = false;
writeFileSync(recordPath, JSON.stringify(next, null, 2) + '\n');
console.log(`${recordPath} updated: ${slot} is real`);
