/**
 * Stack tecnológico — lista inicial editable (del brief y del CV).
 * Sin porcentajes ni niveles de dominio.
 * `icon`: nombre de un ícono de simple-icons (marcas) o de Lucide (genéricos), resuelto en SkillIcon.tsx.
 */
export type SkillCategory = 'frontend' | 'backend' | 'database' | 'tools' | 'design' | 'extra'

export interface Skill {
  name: string
  category: SkillCategory
  icon: string
}

export const SKILL_CATEGORIES: SkillCategory[] = ['frontend', 'backend', 'database', 'tools', 'design', 'extra']

export const skills: Skill[] = [
  { name: 'HTML', category: 'frontend', icon: 'html5' },
  { name: 'CSS', category: 'frontend', icon: 'css' },
  { name: 'JavaScript', category: 'frontend', icon: 'javascript' },
  { name: 'React', category: 'frontend', icon: 'react' },
  { name: 'PHP', category: 'backend', icon: 'php' },
  { name: 'Python', category: 'backend', icon: 'python' },
  { name: 'MySQL', category: 'database', icon: 'mysql' },
  { name: 'Git', category: 'tools', icon: 'git' },
  { name: 'GitHub', category: 'tools', icon: 'github' },
  { name: 'Visual Studio Code', category: 'tools', icon: 'code' },
  { name: 'Figma', category: 'design', icon: 'figma' },
  { name: 'Prototipado', category: 'design', icon: 'prototype' },
  { name: 'Three.js', category: 'extra', icon: 'threedotjs' },
  { name: 'GSAP', category: 'extra', icon: 'gsap' },
  { name: 'Inteligencia artificial', category: 'extra', icon: 'ai' },
  { name: 'Automatización', category: 'extra', icon: 'automation' },
]

/** Nombres que se traducen (los nombres de marca no). */
export const translatableSkills = ['Prototipado', 'Inteligencia artificial', 'Automatización'] as const
