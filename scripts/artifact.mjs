// Single-file copy of the built site, for publishing as a Claude artifact (a link that also opens on a phone).
//   npm run build && node scripts/artifact.mjs ["Artifact title"]
// An artifact is one complete HTML document that loads nothing from beside it, so this reads dist/, inlines the font
// and the scripts, and writes artifact/portfolio.html (git-ignored). The site in dist/ is not changed.
// The v1 artifact is frozen: publish what this writes to the v2 artifact only (see CLAUDE.md, "Versions").
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { rolldown } from 'rolldown';

const DIST = 'dist';
const OUT = 'artifact/portfolio.html';
const TITLE = process.argv[2] || 'Shubham Potdar Portfolio v3';
// What the page is, for the artifact gallery's search. Plain sentences, nothing the page itself does not show.
const SEARCH =
  'A one-page portfolio website for Shubham Potdar, a senior full-stack engineer. You scroll, and a single thread ' +
  'unwinds from a line-drawn portrait and runs down the page, knitting itself into a small drawing with a patch of ' +
  'colour for each job: a coin, a table, a laptop, a padlock, a globe, a trophy and more, and ends by signing his ' +
  'name and turning into a paper plane that flies on to what he is building now, his Instagram page and his music. Black line art on white with soft pastel shapes, or a white line on ' +
  'near-black at night. A personal site, résumé page or CV.';

const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const need = (m, what) => {
  if (!m) throw new Error(`artifact: could not find ${what} in ${DIST}/index.html`);
  return m;
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const head = need(html.match(/<head[^>]*>([\s\S]*?)<\/head>/), 'the head')[1];
const bodyTag = need(html.match(/<body[^>]*>/), 'the body tag')[0];
const bodyRaw = need(html.match(/<body[^>]*>([\s\S]*)<\/body>/), 'the body')[1];
const lang = html.match(/<html[^>]*\blang="([^"]+)"/)?.[1] ?? 'en';
const viewport = head.match(/<meta name="viewport"[^>]*>/)?.[0] ?? '<meta name="viewport" content="width=device-width, initial-scale=1">';
if (/viewport-fit/.test(viewport)) throw new Error('artifact: viewport-fit=cover needs safe-area padding; the site does not use it');

// Styles: inline <style> blocks and any linked stylesheet, with the font file embedded.
const linked = [...head.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="(\/[^"]+\.css)"[^>]*>/g)].map((m) =>
  readFileSync(join(DIST, m[1]), 'utf8'),
);
const inline = [...head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
const css = [...linked, ...inline]
  .join('\n')
  .replace(/url\(\s*["']?(\/[^"')]+\.woff2)["']?\s*\)/g, (_, p) => `url(data:font/woff2;base64,${readFileSync(join(DIST, p)).toString('base64')})`);
if (/url\(\s*["']?\//.test(css)) throw new Error('artifact: a stylesheet still points at a file; inline it here');

// Scripts: keep the inline ones from the head, bundle the ones that point at files into one classic script.
const headScripts = [...head.matchAll(/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/g)].map((m) => m[0]).join('\n');
const entries = [];
const strip = (s) => s.replace(/<script[^>]*\bsrc="(\/[^"]+)"[^>]*><\/script>/g, (_, p) => (entries.push(join(DIST, p)), ''));
strip(head);
let body = strip(bodyRaw).trim();
need(entries.length, 'the engine script');
// One bundle for all of them, not one each: scripts that share a module (the Sound switch and the engine both import
// the sound module) must share one copy of it, or switching sound on in one would never reach the other.
mkdirSync(dirname(OUT), { recursive: true });
const entry = join(dirname(OUT), '.entry.mjs');
writeFileSync(entry, entries.map((e) => `import ${JSON.stringify(resolve(e))};`).join('\n') + '\n');
const bundle = await rolldown({ input: entry, logLevel: 'silent' });
const { output } = await bundle.generate({ format: 'iife', minify: true });
await bundle.close();
rmSync(entry);
if (output.length !== 1) throw new Error('artifact: the scripts did not bundle into one file');
const js = output[0].code + '\n';
const safe = (code) => code.replace(/<\/script/gi, '<\\/script');

// v3: the pictures in public/v3/ are inlined as data, and videos show as their posters: an artifact cannot carry them
// (the Play chips go, and the no-script video fallbacks with them).
body = body
  .replace(/<button class="media__play"[\s\S]*?<\/button>/g, '')
  .replace(/<noscript>(?:(?!<\/noscript>)[\s\S])*?\/v3\/(?:(?!<\/noscript>)[\s\S])*<\/noscript>/g, '')
  .replace(/\s(?:data-loop|data-video)="\/v3\/[^"]+"/g, '')
  .replace(/(src|poster)="\/v3\/([^"]+\.webp)"/g, (_, a, p) => `${a}="data:image/webp;base64,${readFileSync(join(DIST, 'v3', p)).toString('base64')}"`)
  // (inlined pictures are already in the page: loading them lazily only shows grey panels first, so they load at once)
  .replace(/<img([^>]*?) loading="lazy"([^>]*?src="data:)/g, '<img$1$2')
  .replace(/(<img[^>]*?src="data:[^"]*"[^>]*?) loading="lazy"/g, '$1');
if (/\/v3\/[^"]+\.mp4/.test(body)) throw new Error('artifact: a video is still referenced; show its poster instead');

// mailto: links do nothing for many people inside the artifact viewer, so the address is also shown as text there.
// If the site already shows it as text somewhere, nothing is added.
const mail = body.match(/href="mailto:([^"?]+)"/)?.[1];
if (mail && !body.replace(/href="mailto:[^"]*"/g, '').includes(mail)) {
  const at = need(body.match(/<section class="closer"[\s\S]*?<\/section>/), 'the closer');
  const withText = at[0].replace(/<\/section>$/, `<p class="meta" style="margin-top:20px;user-select:all">${esc(mail)}</p></section>`);
  body = body.replace(at[0], withText);
}

const page = `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
<meta charset="utf-8">
${viewport}
<title>${esc(TITLE)}</title>
<meta name="claude:search" content="${esc(SEARCH)}">
${headScripts}
<style>${css}</style>
</head>
${bodyTag}
${body}
<script>${safe(js)}</script>
</body>
</html>
`;

if (/(src|href)="\/(?!\/)/.test(page)) throw new Error('artifact: the page still points at a file beside it');
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, page);
console.log(`${OUT}  "${TITLE}"  ${(page.length / 1024).toFixed(0)} KB  (css ${(css.length / 1024).toFixed(0)} KB with font, js ${(js.length / 1024).toFixed(1)} KB)`);
