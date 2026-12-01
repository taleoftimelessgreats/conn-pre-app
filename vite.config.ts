import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { authDevServer } from './server/devServer';

// `npm run build` emits ONE self-contained dist/index.html (JS, CSS and fonts
// inlined). Presenters can copy it to a pen drive and double-click it on any
// laptop: no server, no internet, no install.
export default defineConfig({
  base: './',
  // authDevServer: sign-in + /api in `npm run dev` (Vercel runs api/*.ts and middleware.ts in production)
  plugins: [react(), viteSingleFile(), authDevServer()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 4000,
  },
  server: { port: 5173, open: false },
});
