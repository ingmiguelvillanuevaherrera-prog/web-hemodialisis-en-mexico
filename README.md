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
| Nombre, teléfonos, WhatsApp, doctora, misión, visión, valores, COFEPRIS, Doctoralia, links de Google Maps | `src/data/clinica.ts` |
| Ubicaciones y horarios, fotos, precio, servicios, equipo, preguntas | `src/content/sedes/coyoacan.md` |
| Logo | `public/logo.png` (ícono del riñón, limpiado de una foto) y `public/favicon.png`. Si llega el archivo original, reemplázalos |
| Colores y fuente | `src/styles/global.css` (bloque `@theme`) |
| Aviso de privacidad y cookies | `src/pages/aviso-de-privacidad.astro` y `src/pages/cookies.astro` |
| Dominio | `astro.config.mjs` (`site`) y `public/robots.txt` |
| Orden de las secciones | `src/pages/index.astro` |

## Pendiente de la clínica

`ejemplo` en `src/data/clinica.ts` está en `false`: la web ya se puede indexar en Google. Si se pone en `true`, vuelve
la barra de "vista previa" y el `noindex`.

- Logo en archivo original (el actual se sacó de una foto)
- Fotos reales de la unidad (hoy son de Unsplash y dicen "Imágenes ilustrativas"; al cambiarlas, `fotosIlustrativas: false`)
- Perfil de Google Maps verificado y sus links en `clinica.ts`; después, reseñas automáticas con la API de Perfil de Negocio
- Confirmar que el 55 1954 8929 tiene WhatsApp
- Revisión del aviso de privacidad por un abogado

## Publicación

Sitio: https://hemodialisismexico.com.mx

Netlify está conectado a este repo: **cada push a `main` se publica solo** (unos 2 minutos).
Los pull requests generan una vista previa privada antes de llegar a producción.

- Dominio: registrado en Akky a nombre de la Dra. Zaragoza.
- DNS: Netlify DNS (`dns1` a `dns4.p06.nsone.net`). Los registros nuevos (por ejemplo, los del correo) se agregan
  en Netlify, no en Akky.
- HTTPS: certificado automático de Netlify.
