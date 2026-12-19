import { defineConfig } from 'vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig({
  publicDir: 'src/public',
  base: './',
  plugins: [
    {
      name: 'verify-immutable-assets',
      generateBundle(_options, bundle) {
        // /assets/* receives a long browser cache; do not copy mutable public
        // files there or accept a bundler output name without a content hash.
        if (existsSync(resolve('src/public/assets'))) throw new Error('Unhashed public files cannot be placed under /assets');
        for (const fileName of Object.keys(bundle).filter(name => name.startsWith('assets/'))) {
          if (!/^assets\/[^/]+-[A-Za-z0-9_-]{8}\.[^.]+$/.test(fileName)) {
            throw new Error(`Non-fingerprinted file cannot use immutable caching: ${fileName}`);
          }
        }
      },
    },
    ...(process.env.CF_WORKER_BUILD ? [cloudflare()] : []),
  ],
  build: { outDir: 'dist', emptyOutDir: true },
});
