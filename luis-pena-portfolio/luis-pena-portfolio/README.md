# Portafolio — Luis Felipe Peña

Portafolio profesional (ES/EN) construido con React + Vite + TypeScript.

## Requisitos

- Node.js 20.19+ (probado con Node 26.13 y npm 11.20)

## Scripts

| Comando           | Qué hace                                      |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo en http://localhost:5173 |
| `npm run dev:api` | Servidor PHP local del formulario (puerto 8787) |
| `npm run og`      | Regenera `public/og-image.png` (Edge headless)  |
| `npm run build`   | Verifica tipos (`tsc -b`) y genera `dist/`    |
| `npm run preview` | Sirve `dist/` para revisar la build           |
| `npm run lint`    | Revisión de código con oxlint                 |

## Stack y responsabilidades

| Librería | Uso |
| --- | --- |
| React 19 + React Router 8 | Interfaz y rutas (`/`, `/projects/:slug`, 404) |
| Tailwind CSS 4 (`@tailwindcss/vite`) | Estilos; tokens de diseño en `src/styles/global.css` (`@theme`) |
| GSAP + ScrollTrigger (`@gsap/react`) | Animaciones ligadas al scroll y secuencias (timelines) |
| Motion (`motion`, antes Framer Motion) | Microinteracciones de componentes y transiciones de ruta |
| Lenis | Scroll suave, desactivado con `prefers-reduced-motion` |
| Three.js | Escena 3D del Hero, cargada en diferido |
| Lucide React | Iconografía |
| Fontsource (Bricolage Grotesque, Manrope) | Tipografías auto-alojadas, sin peticiones a Google Fonts |

## Sistema de diseño

- Tokens en `src/styles/global.css` (`@theme`): colores del brief, escala tipográfica fluida (`text-display`, `text-h1`…`text-lede`), radios con jerarquía (`rounded-panel` > `rounded-card` > `rounded-control`).
- Utilidades propias: `container-site`, `type-display`, `surface`, `grain`, `skip-link`.
- Componentes en `src/components/ui/`: `Button` (botón, enlace interno o externo), `Card` (con reflejo que sigue al cursor), `Tag`, `StatusBadge`, `Section`.
- En desarrollo, la guía visual está en http://localhost:5173/design-system (no existe en producción).
- Motion se carga con `LazyMotion` (`m.*` en lugar de `motion.*`): usar siempre `m.div`, etc.

Regla para no mezclar animaciones: **GSAP** controla todo lo que depende del scroll o del tiempo; **Motion** controla estados de componentes (hover, entrada/salida, cambio de ruta). Un mismo elemento nunca lo animan los dos.

## Estructura

```
src/
  components/   Layout, Navbar, Footer, LanguageSwitcher, Loader, CustomCursor, AnimatedSection
  sections/     Hero, About, Skills, Projects, Services, Workflow, Contact
  pages/        Home, ProjectDetails, NotFound
  router/       Definición de rutas
  three/        Escena y objetos 3D
  animations/   Configuración compartida de GSAP
  data/         projects.ts, skills.ts, services.ts, sections.ts
  i18n/         es.ts (fuente del tipo), en.ts, contexto y provider
  hooks/        useDocumentMeta, useReducedMotion
  styles/       global.css
public/         images/, projects/, models/, fonts/, favicon.svg, robots.txt
```

## Idiomas

- Textos en `src/i18n/es.ts` y `src/i18n/en.ts`. `en.ts` está tipado con la forma de `es.ts`: si falta una traducción, la build falla.
- El idioma elegido se guarda en `localStorage` (`lfp.locale`) y actualiza `<html lang>`, el título y la descripción.

## Contenido

- `src/data/projects.ts`: proyectos (textos `{ es, en }`). Las funcionalidades salen de la documentación y el código de cada proyecto. `null` = pendiente de confirmar; la interfaz oculta ese bloque.
  - Capturas: colocar en `public/projects/<slug>/` y añadirlas a `images` (con ancho, alto y `alt` en ambos idiomas). Mientras no haya, se muestra una portada tipográfica generada.
- `src/data/site.ts`: correo, WhatsApp, GitHub, LinkedIn y foto. Un enlace solo aparece cuando tiene valor (se valida: solo `https:`, `mailto:`, `tel:`).
- `src/data/skills.ts`, `src/data/services.ts`: listas editables. Textos de servicios y proceso en `src/i18n/`.

## Escena 3D (Hero)

- `src/three/Objects/ModularCore.ts`: el objeto (retícula 3×3×3 sin esquinas, 19 bloques en un `InstancedMesh`, 1 draw call, ~11 k triángulos).
- `src/three/Scene/HeroScene.ts`: renderer, cámara, reflejos (`RoomEnvironment` + PMREM, sin descargar HDR), luces y bucle. Independiente de React; `dispose()` libera GPU, listeners y observers.
- `src/three/Scene/HeroCanvas.tsx`: montaje en React (crea su propio `<canvas>` por montaje) y pausa fuera de pantalla.
- `src/three/Scene/HeroVisual.tsx`: carga diferida — espera a `requestIdleCallback`, comprueba WebGL e importa el chunk de Three.js. Si algo falla, el Hero sigue funcionando sin escena.
- Móvil / pocos núcleos / puntero táctil: sin sombras ni antialias, menos subdivisiones, resolución máxima 1.5×.
- `prefers-reduced-motion`: un único fotograma estático, sin bucle.
- Three.js r187: usar `Timer` (no `Clock`, obsoleto) y `PCFShadowMap` (`PCFSoftShadowMap` fue eliminado).

## Formulario de contacto

- Validación en el navegador (`src/lib/contact.ts`) + antispam (campo trampa y tiempo mínimo de llenado).
- Envío: `POST` JSON a `VITE_CONTACT_ENDPOINT`, por defecto `/api/contact.php` (ver `.env`). **Nunca se simula un envío exitoso**: solo una respuesta 2xx muestra "enviado".
- Endpoint propio `public/api/contact.php` (se copia a `dist/api/`):
  - Repite la validación y el antispam en el servidor, limita envíos por IP (5/hora por defecto),
    rechaza orígenes ajenos y evita inyección de cabeceras de correo.
  - Envía con `mail()` de PHP (disponible en Hostinger).
  - Respuestas: 200 enviado · 400 JSON inválido · 403 origen · 405 método · 422 datos · 429 límite · 500 fallo de correo · 503 sin configurar.
- Configuración privada: copia `contact.config.example.php` como `contact.config.php` y súbelo **fuera** de
  `public_html` (junto a esa carpeta). Sin ese archivo, el endpoint responde 503 y el formulario avisa que no está conectado.
- Alternativa sin PHP: apuntar `VITE_CONTACT_ENDPOINT` (en `.env.local`) a un servicio que acepte JSON, como Formspree.

### Probar el endpoint en local

1. `npm run dev:api` (necesita `php` en el PATH; con XAMPP: `C:\xampp\php\php.exe -S 127.0.0.1:8787 -t public`).
2. `npm run dev`: Vite redirige `/api` a ese servidor.
3. Crea `contact.config.php` en la raíz del proyecto con `'allowed_origins' => ['http://localhost:5173']`.
   En Windows/XAMPP `mail()` no tiene servidor SMTP, así que el envío real responde 500: es lo esperado en local.

## SEO

- `vite/seo-plugin.ts` añade en la build los datos estructurados (JSON-LD `Person` + `WebSite`) y genera `robots.txt`.
- Con `VITE_SITE_URL` (en `.env`, con `https://`): también `canonical`, `og:url`, `og:image` absoluta y `sitemap.xml`
  (inicio + una URL por proyecto, desde `src/data/projectSlugs.ts`). Vacía: se omiten, no se inventan URLs.
- Por página (`useDocumentMeta`): título, descripción, Open Graph y canonical. La 404 lleva `noindex`.
- Imagen para redes: `public/og-image.png` (1200×630). Se regenera con `npm run og` desde `scripts/og/og-image.html`
  (Microsoft Edge en modo headless).
- El idioma se cambia en el cliente sin cambiar la URL, por eso no hay `hreflang`; los buscadores indexan la versión en español.

## Rendimiento

- JS inicial dividido en `react`, `router`, `gsap` (con Lenis) e `index`: las librerías conservan su nombre con hash
  entre despliegues y el navegador las mantiene en caché.
- Diferido: Three.js (`HeroCanvas`, solo con WebGL y en tiempo libre), animaciones de Motion (`motionFeatures`)
  y la página de proyecto.
- Fuentes latinas del primer pintado precargadas (`index.html`) y nunca incrustadas como `data:`.
- Medido en la build (local): LCP ≈ 250 ms escritorio / 360 ms móvil, CLS 0, una tarea larga de ~100 ms al iniciar la escena 3D.

## Seguridad y compatibilidad

- Cabeceras (CSP, nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options) en `vite/security-headers.ts`
  (aplicadas en `npm run preview`) y repetidas en `public/.htaccess` para Apache: mantener ambas iguales.
  Si se usa Formspree, añadir su dominio a `connect-src`.
- Navegadores: los que soporta Tailwind CSS 4 (Chrome/Edge 111+, Safari 16.4+, Firefox 128+). Sin WebGL, el Hero se
  muestra sin escena 3D; sin JavaScript, un aviso.

## Despliegue (Apache / Hostinger)

Paso a paso (dominio, SSL, formulario, comprobaciones): **[DEPLOY.md](DEPLOY.md)**. Paquete listo para subir: `npm run package`.

`public/.htaccess` se copia a `dist/`:
- Sirve los archivos reales, devuelve 404 en `/api/*` inexistente y envía el resto de rutas (`/projects/…`) a
  `index.html` para que React Router las resuelva.
- Bloquea archivos ocultos y de configuración.
- Comprime (deflate) y cachea `/assets/*` un año (nombres con hash); `index.html` siempre se revalida.
- Redirección a HTTPS y HSTS están comentadas: activarlas cuando el certificado del dominio funcione.
