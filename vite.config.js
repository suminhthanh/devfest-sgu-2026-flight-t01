import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base so bundle runs cleanly on localhost, Firebase Hosting (/), and GitHub Pages (/repo/)
export default defineConfig({
  base: './',
  plugins: [react()],
});
