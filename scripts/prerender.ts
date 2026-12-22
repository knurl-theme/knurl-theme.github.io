// Fills each built page with its prerendered HTML, so readers without JavaScript, search
// engines and link previews get the whole page. Inlines the page's CSS and the theme script,
// as the hand-written pages did, so nothing blocks the first paint.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { minify, transformWithOxc } from 'vite';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');
const server = join(root, 'dist-server');
const { pages } = (await import(join(server, 'server.js'))) as { pages: Record<string, () => string> };

const source = readFileSync(join(root, 'src/theme-script.ts'), 'utf8');
const { code } = await transformWithOxc(source, 'theme-script.ts', { lang: 'ts' });
const theme = `<script>${(await minify('theme-script.js', code, { compress: true, mangle: true })).code.trim()}</script>`;

const inlined = new Set<string>();
for (const [page, render] of Object.entries(pages)) {
  const file = join(dist, page);
  const html = readFileSync(file, 'utf8')
    .replace('<!--app-->', render)
    .replace('<!--theme-->', theme)
    .replace(
      /<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">\n?/g,
      (_, href: string) => {
      inlined.add(href);
      return `<style>${readFileSync(join(dist, href), 'utf8').trim()}</style>\n`;
    },
    );
  if (/<!--(app|theme)-->/.test(html) || /<link rel="stylesheet" crossorigin/.test(html)) throw new Error(`${page}: not prerendered`);
  writeFileSync(file, html);
}
for (const href of inlined) rmSync(join(dist, href));
rmSync(server, { recursive: true });
