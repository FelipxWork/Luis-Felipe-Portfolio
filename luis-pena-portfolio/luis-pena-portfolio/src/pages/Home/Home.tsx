import { useI18n } from '@/i18n/context'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { Hero } from '@/sections/Hero/Hero'
import { About } from '@/sections/About/About'
import { Skills } from '@/sections/Skills/Skills'
import { Projects } from '@/sections/Projects/Projects'
import { Services } from '@/sections/Services/Services'
import { Workflow } from '@/sections/Workflow/Workflow'
import { Contact } from '@/sections/Contact/Contact'

export default function Home() {
  const { t } = useI18n()
  useDocumentMeta(t.meta.title, t.meta.description)

  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Services />
      <Workflow />
      <Contact />
    </>
  )
}
