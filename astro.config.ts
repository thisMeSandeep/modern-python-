import { readFileSync } from 'node:fs';
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';

const { version: pyodideVersion } = JSON.parse(
  readFileSync(new URL('./node_modules/pyodide/package.json', import.meta.url), 'utf8'),
) as { version: string };

// These headers enable SharedArrayBuffer, which Stop and input() need.
// The production server must send the same two headers.
const headers = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};

const font = (
  name: string,
  cssVariable: string,
  fallbacks: string[],
  styles: ['normal', ...'italic'[]] = ['normal'],
) => ({
  provider: fontProviders.fontsource(),
  name,
  cssVariable,
  fallbacks,
  styles,
  weights: ['400 700'] as [string],
  subsets: ['latin', 'latin-ext'] as [string, string],
});

export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx(), preact(), sitemap()],
  server: { headers },
  markdown: {
    // Colours come from tokens.css, so static code and the editor look the same.
    shikiConfig: { theme: 'css-variables' },
  },
  // Downloaded at build time and served from this site.
  fonts: [
    font('Inter', '--font-inter', ['system-ui', 'sans-serif'], ['normal', 'italic']),
    font('JetBrains Mono', '--font-jetbrains', ['ui-monospace', 'monospace']),
    // Has the same letter widths as Georgia. Used only on devices without Georgia.
    font('Gelasio', '--font-gelasio', ['serif']),
  ],
  vite: {
    define: { __PYODIDE_VERSION__: JSON.stringify(pyodideVersion) },
    worker: { format: 'es' },
    build: { cssTarget: ['chrome123', 'edge123', 'firefox121', 'safari17.5', 'ios17.5'] },
  },
});
