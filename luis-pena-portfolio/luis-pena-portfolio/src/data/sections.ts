/** Secciones ancladas de la Home, en orden. Las etiquetas están en i18n (`nav.<id>`). */
export const SECTION_IDS = ['about', 'skills', 'projects', 'services', 'workflow', 'contact'] as const
export type SectionId = (typeof SECTION_IDS)[number]
