// Writes every missing image slot of v3 as a quiet placeholder panel, never overwriting a file, then writes
// public/v3/media.json (PLAN-v3.md section 11.3). A slot is a placeholder if and only if media.json says so: a file
// this script writes is marked placeholder: true; a file that was already there is real.
//   node scripts/placeholders.mjs
import sharp from 'sharp';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DIR, SLOTS, imageOf } from './slots.mjs';

const recordPath = join(DIR, 'media.json');
const before = existsSync(recordPath) ? JSON.parse(readFileSync(recordPath, 'utf8')) : {};

export async function panel(name, w, h) {
  const fs = Math.round(28 * (w / 540));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="${w}" height="${h}" fill="#e9e6e2"/>
    <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="#d5d1cc"/>
    <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="Helvetica, Arial, sans-serif" font-size="${fs}" fill="#8f8a84">${name}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).webp({ quality: 80 }).toBuffer();
}

export function record(prev = {}) {
  const out = {};
  for (const [name, s] of Object.entries(SLOTS)) {
    const img = imageOf(s);
    const was = prev[name];
    const entry = s.poster
      ? { poster: s.poster, w: s.w, h: s.h, video: existsSync(join(DIR, s.video)) ? s.video : null }
      : { file: s.file, w: s.w, h: s.h };
    if (s.loop && existsSync(join(DIR, s.loop))) Object.assign(entry, { loop: s.loop, loopSeconds: s.loopSeconds });
    entry.placeholder = existsSync(join(DIR, img)) ? !!was?.placeholder : true;
    out[name] = entry;
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const wrote = [];
  for (const [name, s] of Object.entries(SLOTS)) {
    const img = join(DIR, imageOf(s));
    if (existsSync(img)) continue;
    mkdirSync(dirname(img), { recursive: true });
    writeFileSync(img, await panel(name, s.w, s.h));
    wrote.push(name);
  }
  const rec = record(before);
  for (const n of wrote) rec[n].placeholder = true;
  writeFileSync(recordPath, JSON.stringify(rec, null, 2) + '\n');
  console.log(`placeholders written: ${wrote.join(', ') || 'none'}; ${recordPath} updated`);
}
