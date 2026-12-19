/**
 * Datos de contacto y redes. `null` = pendiente de confirmar por Luis Felipe:
 * los componentes no muestran un enlace hasta que tenga un valor real.
 * Las URL se validan con safeExternalUrl() antes de renderizarse.
 */
export const site = {
  name: 'Luis Felipe Peña Liberato',
  shortName: 'Luis Felipe Peña',
  email: null as string | null, // p. ej. 'mailto:…'
  whatsapp: null as string | null, // p. ej. 'https://wa.me/57…'
  github: 'https://github.com/FelipxWork' as string | null,
  linkedin: null as string | null,
  /** Foto profesional en /public/images/ (p. ej. '/images/luis-felipe.webp'). null = marco provisional. */
  photo: null as string | null,
}

export type SocialKey = 'email' | 'whatsapp' | 'github' | 'linkedin'
export const SOCIAL_KEYS: SocialKey[] = ['github', 'linkedin', 'whatsapp', 'email']
