# Guía de despliegue (Hostinger · Apache)

Pasos para publicar el portafolio en un hosting compartido con Apache y PHP (probado contra la configuración
de Hostinger; sirve para cualquier hosting con `mod_rewrite`, `mod_headers` y PHP 8).

> Datos que aún faltan y que solo tú puedes dar: **dominio**, **correo que recibe los mensajes** y
> **correo remitente del mismo dominio**. Mientras falten, el sitio funciona pero sin canonical/sitemap
> y el formulario responde "no conectado" (no se simula ningún envío).

## 1. Antes de construir

1. En `.env`, escribe el dominio final con `https://` y sin barra final:
   ```
   VITE_SITE_URL=https://tudominio.com
   ```
   Con eso la build añade `canonical`, `og:url`, `og:image` absoluta y genera `sitemap.xml`.
2. Si el formulario va a usar otro servicio (p. ej. Formspree) en lugar de `contact.php`, cambia
   `VITE_CONTACT_ENDPOINT` y añade ese dominio a `connect-src` en `vite/security-headers.ts` **y** en `public/.htaccess`.

## 2. Construir el paquete

```powershell
npm run package
```

Ejecuta lint de tipos + build y crea `release/luis-pena-portfolio-AAAAMMDD-HHmm.zip` con el contenido de `dist/`
(incluye `.htaccess` y `api/contact.php`; excluye `.gitkeep`; se detiene si encuentra un `*.config.php`).

Antes, conviene correr las comprobaciones:

```powershell
npm run lint
```

```powershell
npm test
```

## 3. Subir a Hostinger

1. hPanel → **Sitios web → Administrar → Administrador de archivos**.
2. Entra en `public_html/` (si tiene el `default.php` de Hostinger, bórralo).
3. Sube el `.zip` y usa **Extraer** dentro de `public_html/`. Debe quedar `public_html/index.html`
   (no `public_html/dist/index.html`).
4. Comprueba que existe `public_html/.htaccess` (activa "mostrar archivos ocultos" si no lo ves).

## 4. Configurar el formulario de contacto

1. Copia `contact.config.example.php` como `contact.config.php` y rellena:
   - `to`: el correo que recibe los mensajes.
   - `from`: un buzón **del mismo dominio** (p. ej. `web@tudominio.com`); créalo en hPanel → Correos.
     Usar Gmail u otro dominio como remitente hace que el mensaje acabe en spam o sea rechazado.
   - `allowed_origins`: `['https://tudominio.com', 'https://www.tudominio.com']`.
2. Súbelo **una carpeta por encima** de `public_html` (junto a ella, no dentro). Así nunca es accesible por URL.
   El endpoint lo busca en `dirname(public_html)/contact.config.php`.
3. Opcional: si el límite por IP no se respeta (carpeta temporal compartida), crea una carpeta privada fuera de
   `public_html` y ponla en `rate_dir`.

## 5. Dominio y SSL

1. Si el dominio no está en Hostinger: en tu registrador apunta los **nameservers** a los que indica hPanel
   (o crea los registros `A`/`CNAME` que muestra). La propagación puede tardar hasta 24–48 h.
2. hPanel → **Seguridad → SSL**: instala el certificado gratuito y espera a que el estado sea "Activo".
3. Cuando `https://tudominio.com` cargue sin aviso, edita `public_html/.htaccess` y **descomenta**:
   - las dos líneas `RewriteCond %{HTTPS} !=on` / `RewriteRule ^ https://…` (redirección a HTTPS);
   - `Header always set Strict-Transport-Security …` (HSTS). Activa HSTS solo cuando estés seguro: el
     navegador recordará durante un año que el sitio es solo HTTPS.
   Haz el mismo cambio en `public/.htaccess` del proyecto para que la próxima build lo conserve.

## 6. Comprobaciones tras publicar

| Qué | Cómo | Esperado |
| --- | --- | --- |
| Rutas de la SPA | Abrir `https://tudominio.com/projects/kyzent` directamente y recargar | Carga la página del proyecto (no 404 de Apache) |
| 404 de la app | `https://tudominio.com/no-existe` | Página "no encontrada" del sitio |
| API inexistente | `https://tudominio.com/api/nada` | 404 |
| Configuración oculta | `https://tudominio.com/.htaccess` | 403 |
| Caché | DevTools → Red → un archivo de `/assets/` | `Cache-Control: public, max-age=31536000, immutable` |
| HTML | DevTools → Red → documento | `Cache-Control: no-cache` |
| Compresión | DevTools → Red → un `.js` | `Content-Encoding: gzip` (o `br`) |
| Cabeceras de seguridad | [securityheaders.com](https://securityheaders.com) | CSP, nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options |
| SEO | `https://tudominio.com/robots.txt` y `/sitemap.xml` | Ambos responden; el sitemap lista inicio y proyectos |
| Vista previa en redes | [opengraph.xyz](https://www.opengraph.xyz) con la URL | Imagen 1200×630 y título correctos |
| Formulario | Enviar un mensaje real desde el sitio | Mensaje "enviado" y el correo llega a `to` (revisa spam la primera vez) |
| Consola | DevTools → Consola en inicio y un proyecto | Sin errores ni avisos de CSP |

Si el formulario muestra "no conectado" (503), falta `contact.config.php` o está en otra carpeta.
Si muestra error del servidor (500), `mail()` falló: revisa que el remitente sea del dominio.

## 7. Actualizar el sitio

1. Cambia el contenido (`src/data/`, `src/i18n/`), ejecuta `npm run package`.
2. Sube y extrae el nuevo zip en `public_html/` sobrescribiendo. Los archivos viejos de `/assets/` pueden
   borrarse después; `contact.config.php` no se toca porque está fuera de `public_html`.
3. Si activaste HTTPS/HSTS, confirma que el `.htaccess` subido sigue teniéndolos activos.
