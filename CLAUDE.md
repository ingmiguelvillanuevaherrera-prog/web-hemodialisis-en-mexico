# CLAUDE.md — Web de Hemodiálisis en México

Contexto para trabajar en este proyecto con Claude desde cualquier computadora. Habla en español con Miguel.

## Qué es
Landing de la unidad de hemodiálisis **"Hemodiálisis en México"**, dirigida por la nefróloga
**Dra. Rosa María Zaragoza Rodríguez**. Es un cliente real en Coyoacán, CDMX.
- Sitio publicado: https://hemodialisismexico.com.mx (con `ejemplo: false`: Google ya puede indexarla).
- Repo: `ingmiguelvillanuevaherrera-prog/web-hemodialisis-en-mexico`.

## Stack y comandos
- Astro 7 + Tailwind 4. Las páginas son estáticas; la API (`src/pages/api/`) corre en Cloudflare Workers con el
  adaptador `@astrojs/cloudflare` y guarda en MySQL (local) / TiDB Cloud (producción, por Hyperdrive). Node ≥ 22.
- `npm run db:migrar` aplica `db/migraciones/*.sql`. En la laptop de Miguel, el MySQL local está en
  `C:/Users/migue/mysql-local` (fuera del repo) y se enciende sólo para probar; ver README.
- **El adaptador de Cloudflare ya no soporta Pages, sólo Workers.** Por eso la rama del backend no se puede unir a
  `main` hasta mover el proyecto de Cloudflare Pages a Workers (lo hace quien tenga acceso a la cuenta).
- `npm install` · `npm run dev` (http://localhost:4321) · `npm run build` (genera `dist/`).

## Publicación y dominio
- **Cloudflare Pages:** proyecto `web-hemodialisis-en-mexico` en la cuenta de Cloudflare de la clínica
  (hemodialisisbyzaragoza@gmail.com). Está conectado a este repo: **cada push a `main` se publica solo**.
  Compila con el preset Astro, `npm run build`, carpeta `dist` y la variable `NODE_VERSION=24`.
- Cada rama o PR genera una vista previa en `<rama>.web-hemodialisis-en-mexico.pages.dev`. Es pública para quien tenga
  el link: no subir nada privado a una rama.
- **Push a `main` solo cuando Miguel lo pida**, porque eso es publicar. Para revisar cambios antes, usar una rama y un PR.
- Se dejó Netlify (diciembre de 2026) porque su plan gratis ponía la insignia "Powered by Netlify" y pausaba el sitio
  si se acababan los créditos. Cloudflare Pages no tiene marca de agua ni límite de tráfico. El demo viejo
  `clinica-hemodialisis-demo.netlify.app` se borró el 03/12/2026 y ya no hay sitios en Netlify.
- **Dominio:** `hemodialisismexico.com.mx`, registrado en Akky a nombre de la Dra. Zaragoza (pagado hasta el
  27/11/2029). `www` redirige al dominio sin `www` con una Redirect Rule de Cloudflare.
- **DNS:** Cloudflare (`monika.ns.cloudflare.com` y `roman.ns.cloudflare.com`, puestos en Akky). Los registros nuevos
  (correo, verificaciones de Google) se agregan en Cloudflare, no en Akky. No hace falta el "DNS Personalizado" de
  pago de Akky.
- **HTTPS:** certificado automático de Cloudflare. Además, `public/_headers` manda HSTS (el navegador nunca entra sin
  cifrado) y una política de contenido (CSP) que sólo deja cargar recursos del propio sitio, Doctoralia, mapas de Google,
  Unsplash y Google Analytics. **Si se agrega un servicio externo nuevo, hay que sumarlo a la CSP o el navegador lo
  bloquea.** Por eso `astro.config.mjs` saca los scripts a archivos aparte (`assetsInlineLimit: 0`).
- **Google Search Console:** propiedad de dominio verificada con la cuenta de la clínica mediante un registro TXT
  en Cloudflare (no borrarlo). El sitemap `sitemap-index.xml` ya está enviado.

## Dónde se cambia cada cosa
| Qué | Archivo |
|---|---|
| Nombre, teléfonos, WhatsApp, eslogan, datos de la doctora, misión, visión, valores, COFEPRIS, Doctoralia, navegación | `src/data/clinica.ts` |
| Ubicaciones (Coyoacán y Tláhuac), horarios, fotos, precio, servicios, equipo, preguntas frecuentes | `src/content/sedes/coyoacan.md` (su esquema está en `src/content.config.ts`) |
| Links al perfil de Google Maps (ver y escribir reseñas) | `src/data/clinica.ts` (`googlePerfil`, `googleEscribirResena`) |
| Colores y fuentes | `src/styles/global.css` (bloque `@theme`) |
| Orden de las secciones del inicio | `src/pages/index.astro` |
| Aviso de privacidad y cookies | `src/pages/aviso-de-privacidad.astro`, `src/pages/cookies.astro` |
| Banner de cookies y Google Analytics | `src/components/AvisoCookies.astro`; versión de la política en `clinica.ts` (`politicaCookies`) |
| ID de Google Analytics | Variable `PUBLIC_GA_MEASUREMENT_ID`: `.env` en local (ver `.env.example`) y variables de Cloudflare Pages (Production y Preview) |
| Logo (riñón) y favicon | `public/logo.png`, `public/favicon.png` |
| API del registro de consentimientos | `src/pages/api/consentimientos/`, lógica en `src/lib/consentimientos.ts` |
| Conexión a la base y tablas | `src/lib/db.ts`, `wrangler.jsonc` (Hyperdrive), `db/migraciones/` |
| Panel de estadísticas `/admin` | `src/pages/admin.astro`; API en `src/pages/api/admin/`; Google Analytics en `src/lib/ga4.ts` |
| Protección del panel (Cloudflare Access) | `src/middleware.ts` y `src/lib/acceso.ts` |
| Cabeceras de seguridad (HSTS, CSP con la lista de sitios permitidos) | `public/_headers` |

## Decisiones ya tomadas (no cambiarlas sin preguntar)
- **Contacto: WhatsApp y llamadas** (55 1954 8929 y 55 4842 5937; el 55 1242 4727 ya no funciona). No hay formularios.
- **Datos:** sólo se recaban datos anónimos de navegación con Google Analytics 4, y **sólo si el visitante da "Aceptar"**
  en el banner (`src/components/AvisoCookies.astro`). Si rechaza, Analytics no se carga. Los clics a WhatsApp y a
  llamar se miden como eventos `clic_whatsapp` y `clic_llamada`. Si se agregan cookies o servicios nuevos, actualizar
  la política de cookies, el aviso de privacidad y subir `politicaCookies.version` en `clinica.ts` (vuelve a pedir
  permiso).
- **Paleta tomada de soyplenna.com:** berenjena `#7b1648`, malva `#703553`, rosa `#c24f71` (solo el botón de precios),
  crema `#faf7f4`, salvia `#dfecea` y beige `#f4e8de`.
- **Tipografías:** Lato para todo el sitio; **Courgette** solo para el eslogan "¡No espere a que sea una urgencia!".
  Playwrite MX se descartó porque no se leía bien.
- **Inicio:** foto de fondo difuminada con velo malva. A la derecha, el riñón en beige, una línea fina y el eslogan
  (fue la "opción C" que eligió Miguel). La franja "Emergencias de hemodiálisis 24 horas" va **debajo del inicio y no
  sigue al hacer scroll**.
- **Header:** "Hemodiálisis / by Dra. Zaragoza" con el logo del riñón en su color.
- **Logo:** sobre fondos oscuros va en beige y **sin recuadro blanco** (se pinta con una máscara CSS).
- **Sello CSG:** solo en el footer. En Nosotros la certificación es solo texto.
- **Reseñas:** sólo reales, nunca inventadas. Widget oficial de Doctoralia y botones al perfil de Google Maps (se
  muestran cuando sus links están en `clinica.ts`). La lista automática de reseñas de Google, las más nuevas primero,
  saldrá de la API de Perfil de Negocio de Google con una Pages Function de Cloudflare, cuando Google apruebe el acceso.
- **Ortografía:** "Sólo" va **con acento** (así lo pide Miguel). Los textos largos van justificados.
- **Fotos:** las de la unidad son de stock (Unsplash) hasta tener las reales. Evitar fotos que "se vean gringas":
  mejor sin caras o con contexto mexicano. La foto de la doctora es la de su perfil de Doctoralia.
- `ejemplo` en `clinica.ts`: en `true` muestra la barra de "vista previa" y pone `noindex`. Desde diciembre de 2026
  está en `false` (Miguel decidió publicar en Google sin esperar las fotos reales).
- `fotosIlustrativas: true` en `clinica.ts` pone "Imágenes ilustrativas." bajo la galería. Se cambia a `false` cuando
  estén las fotos reales.

## Cómo trabaja Miguel
- Revisa todo en su celular. Hay que verificar cada cambio en escritorio (1440 px) y en celular (375 px) antes de
  darlo por hecho.
- Cuando pide "opciones", conviene armar una página temporal de comparación con los componentes reales y abrirla en
  su navegador a pantalla completa. Esa página se borra cuando elige.
- Pide precisión: no inventar datos de la clínica. Lo que no se sepa se marca como pendiente.

## Git
- Rama `main` = lo publicado (Cloudflare Pages publica cada push).
- **Commits y PRs sin línea `Co-Authored-By` ni firma de Claude Code.**

## Pendiente
- **Backend (Etapa 2, rama `backend-consentimientos`), lo que necesita acceso a las cuentas:** pasar el proyecto de
  Cloudflare Pages a Workers (salida `dist/client` + `dist/server`), crear la base en TiDB Cloud y correr
  `npm run db:migrar` contra ella con `DATABASE_URL`, crear Hyperdrive y poner su id en `wrangler.jsonc`, y agregar la
  regla de límite de peticiones a `/api/*`. Miguel no tiene esos accesos; los maneja otra persona a distancia.
- **Panel (Etapa 3, rama `panel-estadisticas`), lo que necesita acceso a las cuentas:** en Google Cloud, activar la
  "Google Analytics Data API", crear una cuenta de servicio con llave JSON y darle rol de Lector en la propiedad de
  Analytics; poner `GA4_PROPERTY_ID`, `GA4_CLIENT_EMAIL` y el secreto `GA4_PRIVATE_KEY` en Cloudflare. En Cloudflare
  Zero Trust, crear una aplicación de Access para `/admin` y `/api/admin/*` con los correos autorizados, y poner
  `CF_ACCESS_TEAM_DOMAIN` y `CF_ACCESS_AUD`.
- Fotos reales de la unidad (y luego `fotosIlustrativas: false`). Confirmar que el 55 1954 8929 tiene WhatsApp.
- Perfil de Google Maps de la clínica: lo registraron unos estafadores. Recuperarlo con "Solicitar acceso" o con el
  soporte de Google, verificarlo con la cuenta de la doctora, poner la web y pasar sus links a `clinica.ts`.
- Reseñas automáticas de Google: pedir acceso a la API de Perfil de Negocio (Google Cloud, OAuth con la cuenta dueña
  del perfil) y programar `functions/api/resenas-google.js` (Pages Function de Cloudflare).
- Revisar en Search Console que el sitemap pase a "Correcto" y que la página de inicio quede indexada.
- Correo con el dominio (Google Workspace, o el reenvío gratis de Cloudflare Email Routing); sus registros van en
  Cloudflare.
- Revisión del aviso de privacidad por un abogado.
- Documentación para entregar el proyecto y transferir el repo a la clínica (Cloudflare y Search Console ya están en la
  cuenta de la clínica).
