import { Link } from 'react-router'
import { useI18n } from '@/i18n/context'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

export default function NotFound() {
  const { t } = useI18n()
  useDocumentMeta(t.meta.notFoundTitle, undefined, { noindex: true })

  return (
    <section className="mx-auto flex min-h-dvh max-w-3xl flex-col items-start justify-center px-5 md:px-8">
      <p className="font-display text-sm text-fg-muted">404</p>
      <h1 className="mt-2 text-4xl font-semibold">{t.notFound.title}</h1>
      <p className="mt-4 text-fg-muted">{t.notFound.body}</p>
      <Link to="/" className="mt-8 rounded-full border border-line px-5 py-3 text-sm font-medium">
        {t.notFound.back}
      </Link>
    </section>
  )
}
