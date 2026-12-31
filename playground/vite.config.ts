import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Roda a extensão sozinha, com o React de verdade. O build publicado (dist/)
// continua usando o vite.config.ts da raiz.
export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  resolve: { alias: { auctoritas: resolve(import.meta.dirname, '../sdk/auctoritas.ts') } },
  server: { port: 5175, strictPort: true, host: true },
});
