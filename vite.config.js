import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Le indicamos explícitamente a Vite que solo analice index.html y la carpeta src
    entries: ['index.html', 'src/**/*.{js,jsx}'],
  },
  server: {
    watch: {
      ignored: ['**/backup_html/**'],
    },
  },
  // Pruebas unitarias y de componentes: se ejecutan desde la terminal con "npm test"
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/utils/**', 'src/components/**', 'src/pages/**'],
    },
  },
});
