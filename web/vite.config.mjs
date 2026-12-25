// Statik sayt: asl komponentlar + Supabase Edge Function. Server kerak emas (GitHub Pages).
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/postcss';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
export default {
  root: at('.'), base: './', plugins: [react()],
  css: { postcss: { plugins: [tailwind({ base: at('..') })] } },
  resolve: { alias: [
    { find: 'next/link', replacement: at('./src/shim/link.jsx') },
    { find: 'next/navigation', replacement: at('./src/shim/navigation.js') },
    { find: '@/services/http', replacement: at('./src/shim/http.js') },
    { find: '@/lib/supabase/browser', replacement: at('./src/shim/supabase.js') },
    { find: '@/lib/links', replacement: at('./src/shim/links.js') },
    { find: /^@\//, replacement: at('../src/') },
  ] },
  build: { outDir: at('./dist'), emptyOutDir: true },
};
