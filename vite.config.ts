import { defineConfig } from 'vite';
import { cloudflare } from '@cloudflare/vite-plugin';

export default defineConfig({
  publicDir: 'src/public',
  base: './',
  plugins: process.env.CF_WORKER_BUILD ? [cloudflare()] : [],
  build: { outDir: 'dist', emptyOutDir: true },
});
