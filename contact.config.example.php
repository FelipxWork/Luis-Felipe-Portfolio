<?php
/**
 * Configuración del endpoint de contacto (public/api/contact.php).
 *
 * 1. Copia este archivo como contact.config.php.
 * 2. En producción (Hostinger) súbelo FUERA de public_html, en la carpeta que contiene a public_html:
 *      /home/usuario/domains/tu-dominio/contact.config.php
 *      /home/usuario/domains/tu-dominio/public_html/api/contact.php
 *    Así nunca se sirve por web. (O define la variable de entorno CONTACT_CONFIG con su ruta.)
 * 3. No lo subas a ningún repositorio: está en .gitignore.
 *
 * Sin este archivo, el endpoint responde 503 y el formulario avisa que no está conectado.
 */
return [
    // Buzón que recibe los mensajes.
    'to' => 'tu-correo@tu-dominio.com',
    // Remitente: en Hostinger debe ser un buzón del MISMO dominio, o el correo puede rechazarse como spam.
    'from' => 'no-reply@tu-dominio.com',
    'from_name' => 'Portafolio Luis Felipe Peña',
    // Orígenes extra permitidos (el propio dominio ya se acepta). Útil en desarrollo:
    'allowed_origins' => [
        // 'http://localhost:5173',
    ],
    // Límite de envíos por IP.
    'rate_limit' => 5,
    'rate_window' => 3600,
    // Opcional: carpeta del contador de envíos por IP (por defecto, la temporal del sistema).
    // 'rate_dir' => __DIR__ . '/tmp',
];
