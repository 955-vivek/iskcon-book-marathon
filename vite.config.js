import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes asset paths relative, so the site works on GitHub Pages
// no matter what your repository is named.
export default defineConfig({
  plugins: [react()],
  base: './',
});