# Web de Hemodiálisis en México (Coyoacán)

Landing de la unidad de hemodiálisis de la Dra. Rosa María Zaragoza Rodríguez, hecha con Astro + Tailwind.
Sitio estático: no hay base de datos ni formularios. El contacto es por WhatsApp y por llamada.

## Cómo correrla

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # genera la carpeta dist/ para publicar
```

## Dónde se cambia cada cosa

| Qué | Archivo |
|---|---|
| Nombre, teléfonos, WhatsApp, doctora, misión, visión, valores, COFEPRIS, Doctoralia | `src/data/clinica.ts` |
| Ubicaciones y horarios, fotos, precio, servicios, equipo, reseñas de Google, preguntas | `src/content/sedes/coyoacan.md` |
| Logo | `public/logo.png` (ícono del riñón, limpiado de una foto) y `public/favicon.png`. Si llega el archivo original, reemplázalos |
| Colores y fuente | `src/styles/global.css` (bloque `@theme`) |
| Aviso de privacidad y cookies | `src/pages/aviso-de-privacidad.astro` y `src/pages/cookies.astro` |
| Dominio | `astro.config.mjs` (`site`) y `public/robots.txt` |
| Orden de las secciones | `src/pages/index.astro` |

## Pendiente de la clínica

Mientras `ejemplo: true` en `src/data/clinica.ts`, la web muestra una barra de "vista previa" y Google no la indexa.

- Logo en archivo original (el actual se sacó de una foto)
- Fotos reales de la unidad (hoy son de Unsplash)
- Reseñas reales de Google Maps y link al perfil
- Confirmar que el 55 1954 8929 tiene WhatsApp
- Revisión del aviso de privacidad por un abogado

## Publicación

Netlify: `npm run build` y luego `npx netlify-cli deploy --prod --dir dist --no-build`.
