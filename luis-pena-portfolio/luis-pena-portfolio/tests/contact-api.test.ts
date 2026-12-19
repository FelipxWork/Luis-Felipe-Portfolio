/**
 * Pruebas de integración del endpoint public/api/contact.php con el servidor PHP incorporado.
 * PHP: variable PHP_BIN, `php` en el PATH o C:\xampp\php\php.exe. Sin PHP, se omiten.
 * No se envía ningún correo real: el buzón de prueba es example.com y, sin servidor SMTP local,
 * el envío válido termina en 500 (comportamiento esperado y verificado aquí).
 */
import { after, before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, spawnSync, type ChildProcess } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PUBLIC_DIR = fileURLToPath(new URL('../public', import.meta.url))

function findPhp(): string | null {
  for (const bin of [process.env.PHP_BIN, 'php', 'C:\\xampp\\php\\php.exe']) {
    if (bin && spawnSync(bin, ['-v']).status === 0) return bin
  }
  return null
}
const PHP = findPhp()

const valid = {
  name: 'Prueba',
  email: 'prueba@example.com',
  company: '',
  projectType: 'webApp',
  message: 'Mensaje de prueba automatizada con más de veinte caracteres.',
  locale: 'es',
  website: '',
  elapsed: 5000,
}

async function startServer(port: number, configPath: string): Promise<ChildProcess> {
  const server = spawn(PHP!, ['-S', `127.0.0.1:${port}`, '-t', PUBLIC_DIR], {
    env: { ...process.env, CONTACT_CONFIG: configPath },
    stdio: 'ignore',
  })
  for (let i = 0; i < 50; i++) {
    try {
      await fetch(`http://127.0.0.1:${port}/`)
      return server
    } catch {
      await new Promise((r) => setTimeout(r, 100))
    }
  }
  server.kill()
  throw new Error('El servidor PHP no arrancó')
}

const post = (port: number, body: unknown, headers: Record<string, string> = {}) =>
  fetch(`http://127.0.0.1:${port}/api/contact.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })

describe('endpoint de contacto sin configuración', { skip: !PHP && 'PHP no disponible' }, () => {
  const port = 18781
  let server: ChildProcess
  before(async () => {
    server = await startServer(port, join(tmpdir(), 'no-existe-contact.config.php'))
  })
  after(() => server?.kill())

  it('responde 503 y nunca finge un envío', async () => {
    const res = await post(port, valid)
    assert.equal(res.status, 503)
    assert.deepEqual(await res.json(), { ok: false, error: 'unavailable' })
  })
})

describe('endpoint de contacto configurado', { skip: !PHP && 'PHP no disponible' }, () => {
  const port = 18782
  let server: ChildProcess
  let dir: string
  before(async () => {
    dir = mkdtempSync(join(tmpdir(), 'lfp-contact-test-'))
    const config = join(dir, 'contact.config.php')
    // BOM al inicio a propósito: el endpoint debe ignorarlo (editores de Windows).
    writeFileSync(
      config,
      `\uFEFF<?php return ['to' => 'buzon@example.com', 'from' => 'no-reply@example.com', 'rate_limit' => 2, 'rate_dir' => ${JSON.stringify(dir)}];`,
    )
    server = await startServer(port, config)
  })
  after(() => {
    server?.kill()
    if (dir && existsSync(dir)) rmSync(dir, { recursive: true, force: true })
  })

  it('solo acepta POST', async () => {
    const res = await fetch(`http://127.0.0.1:${port}/api/contact.php`)
    assert.equal(res.status, 405)
  })

  it('rechaza JSON mal formado', async () => {
    assert.equal((await post(port, '{nope')).status, 400)
  })

  it('valida en el servidor y señala los campos', async () => {
    const res = await post(port, { name: '', email: 'x', projectType: 'nope', message: 'corto', elapsed: 5000 })
    assert.equal(res.status, 422)
    assert.deepEqual((await res.json()).fields, ['name', 'email', 'projectType', 'message'])
  })

  it('bots (campo trampa o envío instantáneo): 200 sin enviar, respuesta JSON limpia', async () => {
    for (const body of [{ ...valid, website: 'spam' }, { ...valid, elapsed: 100 }]) {
      const res = await post(port, body)
      assert.equal(res.status, 200)
      assert.equal(await res.text(), '{"ok":true}')
    }
  })

  it('rechaza orígenes ajenos', async () => {
    const res = await post(port, valid, { Origin: 'https://otro-sitio.example' })
    assert.equal(res.status, 403)
  })

  it('no permite inyectar cabeceras: un salto de línea en el correo es inválido', async () => {
    const res = await post(port, { ...valid, email: 'a@example.com\r\nBcc: victima@example.com' })
    assert.equal(res.status, 422)
  })

  it('fallo de correo: 500 en JSON, sin avisos de PHP en la respuesta', async () => {
    const res = await post(port, valid)
    assert.equal(res.status, 500)
    assert.deepEqual(await res.json(), { ok: false, error: 'send_failed' })
  })

  it('limita los envíos por IP', async () => {
    await post(port, valid) // segundo intento válido (límite = 2)
    const res = await post(port, valid)
    assert.equal(res.status, 429)
  })
})
