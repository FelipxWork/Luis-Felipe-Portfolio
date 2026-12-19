<?php
/**
 * Endpoint del formulario de contacto (PHP 8.1+, pensado para hosting compartido tipo Hostinger).
 *
 * Recibe: POST application/json { name, email, company, projectType, message, locale, website, elapsed }
 * Responde JSON:
 *   200 { ok: true }                        mensaje entregado al servidor de correo
 *   400 { ok: false, error: "bad_request" } JSON mal formado o demasiado grande
 *   403 { ok: false, error: "forbidden" }   origen no permitido
 *   405 { ok: false, error: "method" }      método distinto de POST
 *   422 { ok: false, error: "invalid", fields: [...] }
 *   429 { ok: false, error: "rate_limited" }
 *   500 { ok: false, error: "send_failed" } mail() falló
 *   503 { ok: false, error: "unavailable" } falta la configuración (no se finge el envío)
 *
 * Configuración: archivo PHP que devuelve un array, FUERA de la carpeta pública:
 *   - Ruta indicada en la variable de entorno CONTACT_CONFIG, o
 *   - ../../contact.config.php respecto a este archivo (en Hostinger: junto a public_html).
 * Ver contact.config.example.php en la raíz del proyecto.
 */

declare(strict_types=1);

// Los avisos de PHP van al log del servidor, nunca a la respuesta (romperían el JSON y exponen rutas).
ini_set('display_errors', '0');
ini_set('log_errors', '1');

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

// ---------- Configuración ----------
$configPath = getenv('CONTACT_CONFIG') ?: dirname(__DIR__, 2) . '/contact.config.php';
// El búfer descarta cualquier salida accidental del archivo (p. ej. un BOM de un editor de Windows).
ob_start();
$config = is_file($configPath) ? require $configPath : null;
ob_end_clean();
if (!is_array($config) || empty($config['to']) || !filter_var($config['to'], FILTER_VALIDATE_EMAIL)) {
    respond(503, ['ok' => false, 'error' => 'unavailable']);
}
$allowedOrigins = $config['allowed_origins'] ?? [];
$rateLimit = (int) ($config['rate_limit'] ?? 5);         // envíos por IP…
$rateWindow = (int) ($config['rate_window'] ?? 3600);   // …por ventana (segundos)
$minElapsed = 3000;                                      // ms mínimos de llenado (igual que el cliente)

// ---------- Método y origen ----------
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Accept');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    respond($origin !== '' && in_array($origin, $allowedOrigins, true) ? 204 : 403, ['ok' => false]);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST, OPTIONS');
    respond(405, ['ok' => false, 'error' => 'method']);
}
// Los navegadores envían Origin en POST: si viene y no está permitido, se rechaza.
// Sin lista configurada solo se acepta el mismo host.
if ($origin !== '') {
    // Compara solo el nombre de host (HTTP_HOST puede incluir el puerto).
    $sameHost = parse_url($origin, PHP_URL_HOST) === parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
    if (!$sameHost && !in_array($origin, $allowedOrigins, true)) {
        respond(403, ['ok' => false, 'error' => 'forbidden']);
    }
}

// ---------- Cuerpo ----------
$raw = file_get_contents('php://input', false, null, 0, 20000);
$data = is_string($raw) ? json_decode($raw, true) : null;
if (!is_array($data)) {
    respond(400, ['ok' => false, 'error' => 'bad_request']);
}

$str = static fn(string $k): string => is_string($data[$k] ?? null) ? trim($data[$k]) : '';
$name = $str('name');
$email = $str('email');
$company = $str('company');
$projectType = $str('projectType');
$message = $str('message');
$locale = $str('locale') === 'en' ? 'en' : 'es';

// ---------- Antispam ----------
// Campo trampa lleno o envío instantáneo: se responde OK sin enviar nada (no dar pistas al bot).
if ($str('website') !== '' || (int) ($data['elapsed'] ?? 0) < $minElapsed) {
    respond(200, ['ok' => true]);
}

// ---------- Validación (mismas reglas que src/lib/contact.ts) ----------
$projectTypes = ['webApp', 'adminSystem', 'inventory', 'invoicing', 'automation', 'ai', 'other'];
$len = static fn(string $s): int => mb_strlen($s, 'UTF-8');
$invalid = [];
if ($name === '' || $len($name) > 100) $invalid[] = 'name';
if ($email === '' || $len($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) $invalid[] = 'email';
if ($len($company) > 120) $invalid[] = 'company';
if (!in_array($projectType, $projectTypes, true)) $invalid[] = 'projectType';
if ($len($message) < 20 || $len($message) > 5000) $invalid[] = 'message';
if ($invalid) {
    respond(422, ['ok' => false, 'error' => 'invalid', 'fields' => $invalid]);
}

// ---------- Límite por IP (archivo temporal; la IP se guarda como hash) ----------
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateDir = is_string($config['rate_dir'] ?? null) && is_dir($config['rate_dir']) ? $config['rate_dir'] : sys_get_temp_dir();
$bucket = $rateDir . '/lfp-contact-' . hash('sha256', $ip . __FILE__) . '.json';
$now = time();
$hits = is_file($bucket) ? (json_decode((string) file_get_contents($bucket), true) ?: []) : [];
$hits = array_values(array_filter($hits, static fn($t) => is_int($t) && $t > $now - $rateWindow));
if (count($hits) >= $rateLimit) {
    respond(429, ['ok' => false, 'error' => 'rate_limited']);
}

// ---------- Correo ----------
// Evita inyección de cabeceras: ningún valor del usuario puede contener saltos de línea en cabeceras.
$oneLine = static fn(string $s): string => trim(preg_replace('/[\r\n\t]+/', ' ', $s) ?? '');
$typeLabels = [
    'webApp' => 'Aplicación web', 'adminSystem' => 'Sistema administrativo', 'inventory' => 'Inventario',
    'invoicing' => 'Facturación', 'automation' => 'Automatización', 'ai' => 'Inteligencia artificial', 'other' => 'Otro',
];

$subject = '=?UTF-8?B?' . base64_encode('Portafolio — nuevo mensaje de ' . $oneLine($name)) . '?=';
$body = implode("\n", [
    'Nombre: ' . $oneLine($name),
    'Correo: ' . $oneLine($email),
    'Empresa: ' . ($company !== '' ? $oneLine($company) : '—'),
    'Tipo de proyecto: ' . $typeLabels[$projectType],
    'Idioma del sitio: ' . $locale,
    '',
    $message,
]);
$from = $config['from'] ?? $config['to'];
$headers = implode("\r\n", [
    'From: ' . $oneLine($config['from_name'] ?? 'Portafolio') . ' <' . $oneLine($from) . '>',
    'Reply-To: ' . $oneLine($email),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);

// Se cuenta el intento antes de enviar: los envíos fallidos también consumen cupo (evita abuso por reintentos).
$hits[] = $now;
@file_put_contents($bucket, json_encode($hits), LOCK_EX);

if (!mail($config['to'], $subject, $body, $headers)) {
    respond(500, ['ok' => false, 'error' => 'send_failed']);
}
respond(200, ['ok' => true]);
