// The picture and video slots of v3 (PLAN-v3.md section 11.1): one folder, fixed names, fixed sizes and limits.
// scripts/placeholders.mjs and scripts/media.mjs both work from this table; public/v3/media.json records what is real.
export const DIR = 'public/v3';
export const SLOTS = {
  countersign: { file: 'building/countersign.webp', w: 1200, h: 720, kb: 150, loop: 'building/countersign.mp4', loopKb: 1024, loopSeconds: 12 },
  macd: { file: 'building/macd.webp', w: 1600, h: 1000, kb: 180 },
  'studio-frame': { file: 'decoded/studio-frame.webp', w: 540, h: 960, kb: 80 },
  // the reel covers are Instagram's 360x640 grid covers, never enlarged
  'reel-1': { file: 'decoded/reel-1.webp', w: 360, h: 640, kb: 60 },
  'reel-2': { file: 'decoded/reel-2.webp', w: 360, h: 640, kb: 60 },
  'reel-3': { file: 'decoded/reel-3.webp', w: 360, h: 640, kb: 60 },
  'rap-1': { poster: 'night/rap-1.webp', w: 540, h: 960, kb: 80, video: 'night/rap-1.mp4', videoKb: 25 * 1024 },
  'rap-2': { poster: 'night/rap-2.webp', w: 540, h: 960, kb: 80, video: 'night/rap-2.mp4', videoKb: 25 * 1024 },
};
/** The image file of a slot (a rap slot's image is its poster). */
export const imageOf = (s) => s.file ?? s.poster;
