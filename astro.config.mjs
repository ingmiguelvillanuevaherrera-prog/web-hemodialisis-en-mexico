// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  // Dominio de la clínica (registrado en Akky, DNS y hosting en Cloudflare)
  site: 'https://hemodialisismexico.com.mx',
  integrations: [sitemap()],
  // Las páginas se generan estáticas; sólo las rutas con `export const prerender = false` (las de /api) corren en
  // Cloudflare Workers.
  // prerenderEnvironment 'node': las páginas estáticas se generan con Node y no necesitan la base de datos al compilar.
  adapter: cloudflare({ prerenderEnvironment: 'node' }),
  vite: {
    plugins: [tailwindcss()],
    // Scripts siempre como archivo aparte (no dentro del HTML), para que la política de contenido (CSP) en
    // public/_headers no tenga que permitir scripts en línea.
    build: { assetsInlineLimit: 0 },
  },
});
