import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 5177,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
