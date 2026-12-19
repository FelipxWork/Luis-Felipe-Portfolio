import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { safeExternalUrl } from '../src/lib/url.ts'
import { projects } from '../src/data/projects.ts'
import { PROJECT_SLUGS } from '../src/data/projectSlugs.ts'
import { site, SOCIAL_KEYS } from '../src/data/site.ts'

describe('enlaces externos', () => {
  it('solo permite https, mailto y tel', () => {
    assert.equal(safeExternalUrl('https://github.com/x'), 'https://github.com/x')
    assert.equal(safeExternalUrl('mailto:hola@example.com'), 'mailto:hola@example.com')
    assert.equal(safeExternalUrl('tel:+573000000000'), 'tel:+573000000000')
    for (const bad of ['javascript:alert(1)', 'http://inseguro.com', 'data:text/html,x', 'no es url', '', null]) {
      assert.equal(safeExternalUrl(bad), null, String(bad))
    }
  })

  it('los datos de contacto configurados son enlaces válidos (o están pendientes)', () => {
    for (const key of SOCIAL_KEYS) {
      const value = site[key]
      if (value !== null) assert.ok(safeExternalUrl(value), `${key} no es un enlace válido: ${value}`)
    }
  })
})

describe('proyectos', () => {
  it('coinciden con las rutas del sitemap, sin duplicados', () => {
    assert.deepEqual(
      projects.map((p) => p.slug),
      [...PROJECT_SLUGS],
    )
  })

  it('tienen textos en ambos idiomas', () => {
    for (const p of projects) {
      for (const field of [p.category, p.summary, p.solution, p.problem, p.objective, ...p.features]) {
        if (field === null) continue
        assert.ok(field.es.trim() && field.en.trim(), `${p.slug}: falta un texto en ES o EN`)
      }
      assert.ok(p.stack.length > 0, `${p.slug}: stack vacío`)
    }
  })

  it('las capturas existen en public/ y tienen texto alternativo', () => {
    for (const p of projects) {
      for (const img of p.images) {
        assert.ok(existsSync(new URL(`../public${img.src}`, import.meta.url)), `${p.slug}: falta ${img.src}`)
        assert.ok(img.alt.es && img.alt.en, `${p.slug}: ${img.src} sin alt`)
      }
    }
  })

  it('demo y repositorio, si existen, son enlaces https', () => {
    for (const p of projects) {
      for (const url of [p.demoUrl, p.repoUrl]) {
        if (url !== null) assert.ok(url.startsWith('https://') && safeExternalUrl(url), `${p.slug}: ${url}`)
      }
    }
  })
})
