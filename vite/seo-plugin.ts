import type { HtmlTagDescriptor, Plugin } from 'vite'
import { PROJECT_SLUGS } from '../src/data/projectSlugs.ts'
import { site } from '../src/data/site.ts'

/**
 * SEO en build:
 * - Inserta en index.html los datos estructurados (JSON-LD: Person + WebSite).
 * - Con VITE_SITE_URL definida: canonical, og:url, og:image / twitter:image absolutos y sitemap.xml.
 * - Genera robots.txt (con la línea Sitemap solo si hay dominio).
 * Sin dominio no se inventan URLs: se omite todo lo que necesita una dirección absoluta.
 */
export function seoPlugin(rawSiteUrl: string | undefined): Plugin {
  const siteUrl = normalizeSiteUrl(rawSiteUrl)
  const routes = ['/', ...PROJECT_SLUGS.map((slug) => `/projects/${slug}`)]

  return {
    name: 'lfp-seo',
    transformIndexHtml() {
      const sameAs = [site.github, site.linkedin].filter((u): u is string => !!u && u.startsWith('https://'))
      const person = {
        '@type': 'Person',
        name: site.name,
        alternateName: site.shortName,
        jobTitle: 'Software Developer & Digital Solutions Creator',
        ...(siteUrl && { url: `${siteUrl}/` }),
        ...(sameAs.length > 0 && { sameAs }),
      }
      const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          person,
          {
            '@type': 'WebSite',
            name: site.shortName,
            inLanguage: ['es', 'en'],
            ...(siteUrl && { url: `${siteUrl}/` }),
          },
        ],
      }

      const head: HtmlTagDescriptor[] = [
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          // JSON dentro de <script>: se escapa "<" para que ningún texto pueda cerrar la etiqueta.
          children: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          injectTo: 'head',
        },
      ]
      if (siteUrl) {
        const image = `${siteUrl}/og-image.png`
        head.push(
          { tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}/` }, injectTo: 'head' },
          meta('property', 'og:url', `${siteUrl}/`),
          meta('property', 'og:image', image),
          meta('property', 'og:image:width', '1200'),
          meta('property', 'og:image:height', '630'),
          meta('property', 'og:image:alt', `${site.shortName} — Software Developer & Digital Solutions Creator`),
          meta('name', 'twitter:image', image),
        )
      }
      return head
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: ['User-agent: *', 'Allow: /', ...(siteUrl ? ['', `Sitemap: ${siteUrl}/sitemap.xml`] : []), ''].join('\n'),
      })
      if (!siteUrl) {
        this.warn('VITE_SITE_URL vacía: se omiten canonical, og:image absoluta y sitemap.xml.')
        return
      }
      const urls = routes.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
    },
  }
}

function meta(attr: 'name' | 'property', key: string, content: string): HtmlTagDescriptor {
  return { tag: 'meta', attrs: { [attr]: key, content }, injectTo: 'head' }
}

/** Acepta solo https://dominio[/ruta] y quita la barra final. */
function normalizeSiteUrl(raw: string | undefined): string | null {
  if (!raw?.trim()) return null
  const url = new URL(raw.trim())
  if (url.protocol !== 'https:') throw new Error(`VITE_SITE_URL debe usar https:// (recibido: ${raw})`)
  return url.href.replace(/\/$/, '')
}
