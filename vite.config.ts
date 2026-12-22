import { readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Width and height of a WebP file, read from its header. */
function webpSize(file: string): [number, number] {
  const b = readFileSync(file);
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  if (chunk === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(`${file}: not a WebP`);
}

/**
 * Pixel sizes of pictures in public/, read at build time so pages never hard-code them.
 * `import sizes from 'virtual:sizes/home'` has the lightbox pictures (one per app; all eight
 * themes share a size), 'virtual:sizes/about' the About page's figures. Keys are paths in public/.
 */
const pictures: Record<string, RegExp> = {
  home: /^[a-z]+\/poster-light-full\.webp$/,
  about: /^about\/(braun-light|bakeoff\/[a-z]+-\d-light-1120)\.webp$/,
};

function sizes(): Plugin {
  const prefix = 'virtual:sizes/';
  const root = join(import.meta.dirname, 'public');
  return {
    name: 'sizes',
    resolveId: (source) => (source.startsWith(prefix) ? `\0${source}` : undefined),
    load(source) {
      if (!source.startsWith(`\0${prefix}`)) return;
      const wanted = pictures[source.slice(prefix.length + 1)];
      const found: Record<string, [number, number]> = {};
      for (const entry of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
        const path = entry.split(sep).join('/');
        if (wanted.test(path)) found[path] = webpSize(join(root, path));
      }
      return `export default ${JSON.stringify(found)}`;
    },
  };
}

/** The dev server renders pages the way scripts/prerender.ts does for the build. */
function prerender(): Plugin {
  return {
    name: 'prerender',
    apply: 'serve',
    async transformIndexHtml(html, { path, server }) {
      const { pages } = await server!.ssrLoadModule('/src/server.tsx');
      const page = path.replace(/^\//, '');
      return html.replace('<!--app-->', pages[page]()).replace('<!--theme-->', '<script type="module" src="/src/theme-script.ts"></script>');
    },
  };
}

export default defineConfig({
  // React is Preact's compat layer, a tenth of its size, in the browser and when prerendering,
  // so the prerendered figures are exactly what the browser hydrates. Ramka is bundled into the
  // prerenderer so it gets Preact too.
  resolve: {
    alias: [
      { find: /^react-dom\/client$/, replacement: 'preact/compat/client' },
      { find: /^react-dom\/server$/, replacement: 'preact/compat/server' },
      { find: /^react-dom$/, replacement: 'preact/compat' },
      { find: /^react$/, replacement: 'preact/compat' },
      { find: /^react\/jsx-runtime$/, replacement: 'preact/jsx-runtime' },
      { find: /^react\/jsx-dev-runtime$/, replacement: 'preact/jsx-dev-runtime' },
    ],
  },
  ssr: { noExternal: ['@ramka/react'] },
  appType: 'mpa',
  plugins: [react(), sizes(), prerender()],
  // The CSS ships as written: it targets current browsers (light-dark(), :has()), which a
  // transform would lower into something else.
  css: { transformer: 'postcss' },
  build: {
    cssMinify: false,
    rollupOptions: {
      input: {
        home: join(import.meta.dirname, 'index.html'),
        about: join(import.meta.dirname, 'about/index.html'),
      },
    },
  },
});
