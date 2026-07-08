import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  server: { open: true },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('index.html', import.meta.url)),
        archive: fileURLToPath(new URL('archive.html', import.meta.url)),
        routes: fileURLToPath(new URL('routes.html', import.meta.url)),
        evidence: fileURLToPath(new URL('evidence.html', import.meta.url)),
        final: fileURLToPath(new URL('final.html', import.meta.url)),
      },
    },
  },
});
