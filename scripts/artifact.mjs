// Single-file copy of the built site, for publishing as a Claude artifact (a private link that also opens on a phone).
//   npm run build && node scripts/artifact.mjs
// The artifact viewer supplies its own document shell and loads nothing from beside the page, so this reads dist/,
// inlines the font and the scripts, drops <html>, <head> and <body>, and writes artifact/portfolio.html (git-ignored).
// The site in dist/ is not changed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { rolldown } from 'rolldown';

const DIST = 'dist';
const OUT = 'artifact/portfolio.html';
const TITLE = 'Shubham Potdar Portfolio';

const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const need = (m, what) => {
  if (!m) throw new Error(`artifact: could not find ${what} in ${DIST}/index.html`);
  return m;
};
const head = need(html.match(/<head[^>]*>([\s\S]*?)<\/head>/), 'the head')[1];
const bodyRaw = need(html.match(/<body[^>]*>([\s\S]*)<\/body>/), 'the body')[1];
const lang = html.match(/<html[^>]*\blang="([^"]+)"/)?.[1] ?? 'en';
const bodyId = html.match(/<body[^>]*\bid="([^"]+)"/)?.[1] ?? '';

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
const body = strip(bodyRaw);
need(entries.length, 'the engine script');
let js = '';
for (const input of entries) {
  const bundle = await rolldown({ input, logLevel: 'silent' });
  const { output } = await bundle.generate({ format: 'iife', minify: true });
  js += output[0].code + '\n';
  await bundle.close();
}
const safe = (code) => code.replace(/<\/script/gi, '<\\/script');

const page = `<title>${TITLE}</title>
<script>
  // The artifact viewer supplies <html> and <body>: restore what the site sets on them.
  document.documentElement.lang = ${JSON.stringify(lang)};
  ${bodyId ? `document.body.id = ${JSON.stringify(bodyId)};` : ''}
</script>
${headScripts}
<style>${css}</style>
<style>
  /* Artifact copy only. The viewer pads :root by the phone's safe-area insets, so keep the thread overlay in
     document coordinates and keep the sticky nav below the phone's status bar. Outside a phone app the insets are 0. */
  body { position: static; }
  html { scroll-padding-top: calc(var(--nav-h) + 32px + env(safe-area-inset-top, 0px)); }
  .nav { top: env(safe-area-inset-top, 0px); }
  body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--paper); }
</style>
${body.trim()}
<script>${safe(js)}</script>
`;

if (/(src|href)="\/(?!\/)/.test(page)) throw new Error('artifact: the page still points at a file beside it');
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, page);
console.log(`${OUT}  ${(page.length / 1024).toFixed(0)} KB  (css ${(css.length / 1024).toFixed(0)} KB with font, js ${(js.length / 1024).toFixed(1)} KB)`);
