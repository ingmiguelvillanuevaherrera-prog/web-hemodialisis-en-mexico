// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // Dominio de la clínica (registrado en Akky, DNS en Netlify)
  site: 'https://hemodialisismexico.com.mx',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
