import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { LIMITS, MIN_FILL_TIME, submitContact, validateAll, validateField, type ContactValues } from '../src/lib/contact.ts'

const valid: ContactValues = {
  name: 'Ana Pérez',
  email: 'ana@example.com',
  company: '',
  projectType: 'webApp',
  message: 'Necesito un sistema para gestionar inventario.',
}

describe('validación del formulario de contacto', () => {
  it('acepta un formulario válido (empresa opcional)', () => {
    assert.deepEqual(validateAll(valid), {})
  })

  it('exige nombre, correo, tipo de proyecto y mensaje', () => {
    const errors = validateAll({ name: ' ', email: '', company: '', projectType: '', message: '' })
    assert.deepEqual(errors, {
      name: 'nameRequired',
      email: 'emailRequired',
      projectType: 'projectTypeRequired',
      message: 'messageRequired',
    })
  })

  it('detecta correos mal escritos', () => {
    for (const email of ['ana', 'ana@', 'ana@dominio', 'ana @dominio.com', 'ana@dominio.c']) {
      assert.equal(validateField('email', { ...valid, email }), 'emailInvalid', email)
    }
  })

  it('rechaza tipos de proyecto que no existen', () => {
    assert.equal(validateField('projectType', { ...valid, projectType: 'hack' as never }), 'projectTypeRequired')
  })

  it('aplica longitud mínima y máxima del mensaje', () => {
    assert.equal(validateField('message', { ...valid, message: 'corto' }), 'messageShort')
    assert.equal(validateField('message', { ...valid, message: 'x'.repeat(LIMITS.message + 1) }), 'tooLong')
  })
})

describe('antispam en el cliente', () => {
  it('campo trampa lleno: responde éxito sin enviar nada', async () => {
    const result = await submitContact(valid, { honeypot: 'http://spam', startedAt: 0, locale: 'es' })
    assert.deepEqual(result, { ok: true })
  })

  it('envío más rápido que el mínimo: se rechaza', async () => {
    const result = await submitContact(valid, { honeypot: '', startedAt: Date.now(), locale: 'es' })
    assert.deepEqual(result, { ok: false, reason: 'tooFast' })
    assert.ok(MIN_FILL_TIME >= 2000)
  })
})
