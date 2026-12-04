# Web de Hemodiálisis en México (Coyoacán)

Landing de la unidad de hemodiálisis de la Dra. Rosa María Zaragoza Rodríguez, hecha con Astro + Tailwind.
Las páginas son estáticas y no hay formularios: el contacto es por WhatsApp y por llamada. Sólo la API de `/api`
corre en el servidor (Cloudflare Workers) y guarda en MySQL el registro de decisiones sobre cookies.

## Cómo correrla

```sh
npm install
npm run dev        # http://localhost:4321 (con la API, si el MySQL local está encendido)
npm run build      # genera dist/client (páginas) y dist/server (API)
npm run db:migrar  # crea o actualiza las tablas de MySQL
```

### Base de datos en local

1. Instalar MySQL 8.4 (`winget install Oracle.MySQL`) y crear una base `hemodialisis` con un usuario sólo para ella
   (autenticación `mysql_native_password`, igual que TiDB Cloud). MySQL debe escuchar sólo en `127.0.0.1`.
2. Copiar `.env.example` como `.env` y llenar `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`.
3. `npm run db:migrar` y luego `npm run dev`.

Las migraciones están en `db/migraciones/` y se aplican en orden; la tabla `migraciones_aplicadas` lleva la cuenta.

### API

| Método | Ruta | Qué hace |
|---|---|---|
| POST | `/api/consentimientos` | Guarda la decisión la primera vez (`{ id, decision, version }`) |
| GET | `/api/consentimientos/:id` | Consulta el registro propio |
| PUT | `/api/consentimientos/:id` | Cambia la decisión (`{ decision, version }`) |
| DELETE | `/api/consentimientos/:id` | Borra el registro |

El `id` es un UUID que genera el navegador del visitante. No se guardan nombres, teléfonos ni direcciones IP. Los datos
inválidos responden 400, un id que no existe 404, otro sitio web 403 y la base caída 503.

### Panel de estadísticas (`/admin`)

Página privada con las visitas, los clics a WhatsApp y a llamar, y el porcentaje de personas que aceptan las cookies,
por periodo de 7, 30 o 90 días, con gráfica por día y tabla. El botón "Actualizar" trae de Google Analytics los últimos
30 días (API de datos de GA4 con una cuenta de servicio) y los guarda en la tabla `estadisticas_diarias`.

`/admin` y `/api/admin/*` los protege **Cloudflare Access** (sólo correos autorizados, con código por correo), y
`src/middleware.ts` revisa además la firma del token de Access en cada petición. En `npm run dev`, si no hay variables
de Access, el panel abre en "modo local".

| Método | Ruta | Qué hace |
|---|---|---|
| POST | `/api/admin/estadisticas/sincronizar` | Trae los últimos 30 días de Analytics y los guarda |
| GET | `/api/admin/estadisticas?desde=&hasta=` | Cifras guardadas por día y totales (sin fechas: 30 días) |
| DELETE | `/api/admin/estadisticas/:fecha` | Borra las cifras de un día |
| GET | `/api/admin/consentimientos?desde=&hasta=` | Cuántos aceptaron y cuántos rechazaron |

Las variables que necesita están en `.env.example` (`GA4_*` y `CF_ACCESS_*`).

## Dónde se cambia cada cosa

| Qué | Archivo |
|---|---|
| Nombre, teléfonos, WhatsApp, doctora, misión, visión, valores, COFEPRIS, Doctoralia, links de Google Maps | `src/data/clinica.ts` |
| Ubicaciones y horarios, fotos, precio, servicios, equipo, preguntas | `src/content/sedes/coyoacan.md` |
| Logo | `public/logo.png` (ícono del riñón, limpiado de una foto) y `public/favicon.png`. Si llega el archivo original, reemplázalos |
| Colores y fuente | `src/styles/global.css` (bloque `@theme`) |
| Cabeceras de seguridad y lista de sitios externos permitidos (CSP) | `public/_headers` |
| Aviso de privacidad y cookies | `src/pages/aviso-de-privacidad.astro` y `src/pages/cookies.astro` |
| Dominio | `astro.config.mjs` (`site`) y `public/robots.txt` |
| Google Analytics | Variable `PUBLIC_GA_MEASUREMENT_ID`: `.env` en local (copia `.env.example`) y variables de Cloudflare. El banner de cookies está en `src/components/AvisoCookies.astro` |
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

Cloudflare Pages está conectado a este repo: **cada push a `main` se publica solo** (unos 2 minutos).
Cada rama o pull request genera una vista previa en `<rama>.web-hemodialisis-en-mexico.pages.dev` (pública para quien
tenga el link).

- Compilación en Cloudflare: preset Astro, `npm run build`, carpeta `dist`, variable `NODE_VERSION=24`.
- Dominio: registrado en Akky a nombre de la Dra. Zaragoza.
- DNS: Cloudflare (`monika.ns.cloudflare.com` y `roman.ns.cloudflare.com`, puestos en Akky). Los registros nuevos
  (por ejemplo, los del correo) se agregan en Cloudflare, no en Akky.
- `www` redirige al dominio sin `www` con una Redirect Rule de Cloudflare.
- HTTPS: certificado automático de Cloudflare, con HSTS y demás cabeceras de seguridad en `public/_headers`. Si se
  agrega un servicio externo (otro widget, mapa o fuente de fotos), hay que sumarlo a la CSP de ese archivo.
- Google Search Console: propiedad de dominio verificada con un registro TXT en Cloudflare (no borrarlo).
