# CLAUDE.md — Web de Hemodiálisis en México

Contexto para trabajar en este proyecto con Claude desde cualquier computadora. Habla en español con Miguel.

## Qué es
Landing de la unidad de hemodiálisis **"Hemodiálisis en México"**, dirigida por la nefróloga
**Dra. Rosa María Zaragoza Rodríguez**. Es un cliente real en Coyoacán, CDMX.
- Sitio publicado: https://hemodialisismexico.com.mx (sigue con `ejemplo: true`, ver abajo).
- Repo: `ingmiguelvillanuevaherrera-prog/web-hemodialisis-en-mexico`.

## Stack y comandos
- Astro 7 + Tailwind 4, sitio estático. Node ≥ 22.
- `npm install` · `npm run dev` (http://localhost:4321) · `npm run build` (genera `dist/`).

## Publicación y dominio
- **Netlify:** proyecto `web-hemodialisis-en-mexico` en el equipo `ingmiguelvillanuevaherrera-prog` (se entra con
  GitHub). Está conectado a este repo: **cada push a `main` se publica solo**. Los PR generan una vista previa privada.
- **Push a `main` solo cuando Miguel lo pida**, porque eso es publicar. Para revisar cambios antes, usar una rama y un PR.
- El plan Free de Netlify da 300 créditos al mes y cada publicación a producción gasta 15. Si se acaban, Netlify pausa
  el sitio hasta el mes siguiente. Conviene juntar cambios en un solo push.
- **Dominio:** `hemodialisismexico.com.mx`, registrado en Akky a nombre de la Dra. Zaragoza (registro del 27/11/2026).
  `www` redirige al dominio sin `www`.
- **DNS:** Netlify DNS (`dns1` a `dns4.p06.nsone.net`, puestos en Akky). Los registros nuevos (correo, verificaciones
  de Google) se agregan en Netlify, no en Akky. No hace falta el "DNS Personalizado" de pago de Akky.
- **HTTPS:** certificado automático de Netlify.

## Dónde se cambia cada cosa
| Qué | Archivo |
|---|---|
| Nombre, teléfonos, WhatsApp, eslogan, datos de la doctora, misión, visión, valores, COFEPRIS, Doctoralia, navegación | `src/data/clinica.ts` |
| Ubicaciones (Coyoacán y Tláhuac), horarios, fotos, precio, servicios, equipo, reseñas de Google, preguntas frecuentes | `src/content/sedes/coyoacan.md` (su esquema está en `src/content.config.ts`) |
| Colores y fuentes | `src/styles/global.css` (bloque `@theme`) |
| Orden de las secciones del inicio | `src/pages/index.astro` |
| Aviso de privacidad y cookies | `src/pages/aviso-de-privacidad.astro`, `src/pages/cookies.astro` |
| Logo (riñón) y favicon | `public/logo.png`, `public/favicon.png` |

## Decisiones ya tomadas (no cambiarlas sin preguntar)
- **Contacto: WhatsApp y llamadas** (55 1954 8929 y 55 1242 4727). No hay formularios ni captura de datos.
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
- **Reseñas:** widget oficial de Doctoralia (calificación y opiniones reales). Las de Google siguen siendo de ejemplo.
- **Ortografía:** "Sólo" va **con acento** (así lo pide Miguel). Los textos largos van justificados.
- **Fotos:** las de la unidad son de stock (Unsplash) hasta tener las reales. Evitar fotos que "se vean gringas":
  mejor sin caras o con contexto mexicano. La foto de la doctora es la de su perfil de Doctoralia.
- `ejemplo: true` en `clinica.ts` muestra la barra de "vista previa" y pone `noindex`. Se cambia a `false` cuando
  estén las fotos y las reseñas reales.

## Cómo trabaja Miguel
- Revisa todo en su celular. Hay que verificar cada cambio en escritorio (1440 px) y en celular (375 px) antes de
  darlo por hecho.
- Cuando pide "opciones", conviene armar una página temporal de comparación con los componentes reales y abrirla en
  su navegador a pantalla completa. Esa página se borra cuando elige.
- Pide precisión: no inventar datos de la clínica. Lo que no se sepa se marca como pendiente.

## Git
- Rama `main` = lo publicado (Netlify publica cada push).
- **Commits y PRs sin línea `Co-Authored-By` ni firma de Claude Code.**

## Pendiente
- Fotos reales de la unidad, reseñas reales de Google y confirmar que el 55 1954 8929 tiene WhatsApp.
- Cuando estén las fotos y las reseñas: `ejemplo: false` y dar de alta el sitio en Google Search Console.
- Correo con el dominio (Google Workspace u otra opción más barata); sus registros van en Netlify DNS.
- Borrar el demo viejo `clinica-hemodialisis-demo.netlify.app` (está en otra cuenta de Netlify de Miguel).
- Revisión del aviso de privacidad por un abogado.
- Documentación para entregar el proyecto y transferir el repo y el proyecto de Netlify a la clínica.
