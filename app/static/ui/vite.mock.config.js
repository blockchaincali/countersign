import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@forge/bridge': fileURLToPath(new URL('./dev/mock-bridge.js', import.meta.url)) } },
  build: { outDir: 'dev/preview', emptyOutDir: true },
});
