// @ts-check
import { defineConfig } from 'astro/config';
import { readdir, rm } from 'node:fs/promises';

// The drawings contact sheet (src/pages/drawings.astro) is a dev tool. Keep it out of the shipped site.
const dropContactSheet = {
  name: 'drop-contact-sheet',
  hooks: {
    /** @param {{ dir: URL }} options */
    'astro:build:done': async ({ dir }) => {
      await rm(new URL('drawings/', dir), { recursive: true, force: true });
      for (const f of await readdir(new URL('_astro/', dir))) {
        if (f.startsWith('drawings.')) await rm(new URL(`_astro/${f}`, dir));
      }
    },
  },
};

export default defineConfig({
  site: 'https://shubhampotdar.github.io',
  output: 'static',
  compressHTML: true,
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
  integrations: [dropContactSheet],
});
