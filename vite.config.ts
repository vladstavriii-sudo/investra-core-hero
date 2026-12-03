import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/investra-core-hero/' : '/',
  plugins: [react()],
}));
