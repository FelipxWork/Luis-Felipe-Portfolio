/**
 * Rutas de los proyectos (/projects/<slug>), en el orden en que se muestran.
 * Archivo sin dependencias: lo usan tanto la app (projects.ts) como la build (sitemap.xml en vite.config.ts).
 */
export const PROJECT_SLUGS = ['equipbio-lima', 'gallete-ka', 'kyzent', 'surtident'] as const

export type ProjectSlug = (typeof PROJECT_SLUGS)[number]
