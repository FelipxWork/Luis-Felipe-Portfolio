import {
  siCss,
  siFigma,
  siGit,
  siGithub,
  siGsap,
  siHtml5,
  siJavascript,
  siMysql,
  siPhp,
  siPython,
  siReact,
  siThreedotjs,
} from 'simple-icons'
import { Code2, PenTool, Sparkles, Workflow, type LucideIcon } from 'lucide-react'

// Importaciones con nombre: Vite solo incluye estos íconos en la build (tree-shaking).
const brand: Record<string, { path: string }> = {
  html5: siHtml5,
  css: siCss,
  javascript: siJavascript,
  react: siReact,
  php: siPhp,
  python: siPython,
  mysql: siMysql,
  git: siGit,
  github: siGithub,
  figma: siFigma,
  threedotjs: siThreedotjs,
  gsap: siGsap,
}

// Genéricos (sin marca, o marcas que simple-icons no incluye como VS Code).
const generic: Record<string, LucideIcon> = {
  code: Code2,
  prototype: PenTool,
  ai: Sparkles,
  automation: Workflow,
}

/** Ícono monocromo (currentColor) de una tecnología. Decorativo: el nombre siempre se muestra en texto. */
export function SkillIcon({ icon, size = 20 }: { icon: string; size?: number }) {
  const b = brand[icon]
  if (b) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false">
        <path d={b.path} />
      </svg>
    )
  }
  const G = generic[icon] ?? Code2
  return <G size={size} strokeWidth={1.6} aria-hidden="true" />
}
