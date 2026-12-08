// @ts-check
import { defineConfig } from 'astro/config';
import { readdir, rm } from 'node:fs/promises';

// Dev-only pages: the drawings contact sheet (src/pages/drawings.astro) and the link-preview card that scripts/og.mjs
// turns into public/og.png (src/pages/og.astro). Keep both out of the shipped site.
const devPages = ['drawings', 'og'];
const dropContactSheet = {
  name: 'drop-dev-pages',
  hooks: {
    /** @param {{ dir: URL }} options */
    'astro:build:done': async ({ dir }) => {
      for (const page of devPages) {
        await rm(new URL(`${page}/`, dir), { recursive: true, force: true });
        for (const f of await readdir(new URL('_astro/', dir))) {
          if (f.startsWith(`${page}.`)) await rm(new URL(`_astro/${f}`, dir));
        }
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
