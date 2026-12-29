import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      ignored: [
        '**/*.pdf',
        '**/panels_all_photos/**',
        '**/public/images/saark/**',
        '**/public/images/panels/**',
        '**/public/images/brochure/**',
        '**/public/docs/**',
      ],
    },
  },
});
