import { useI18n } from '@/i18n/context'
import { SKILL_CATEGORIES, skills } from '@/data/skills'
import { Section } from '@/components/ui/Section'
import { SkillIcon } from './SkillIcon'

/**
 * Stack: una fila por categoría (etiqueta a la izquierda, tecnologías a la derecha).
 * Sin porcentajes ni niveles. Microinteracción: el ícono toma color y la pastilla se ilumina al pasar el cursor.
 */
export function Skills() {
  const { t } = useI18n()
  const names = t.skills.names as Record<string, string>

  return (
    <Section id="skills" title={t.skills.title} intro={<p>{t.skills.intro}</p>} className="border-t border-line">
      <div className="divide-y divide-line border-y border-line">
        {SKILL_CATEGORIES.map((category) => (
          <div key={category} className="grid gap-5 py-7 md:grid-cols-12 md:items-center md:gap-6">
            <h3 className="font-sans text-sm font-semibold text-fg-muted md:col-span-3">
              {t.skills.categories[category]}
            </h3>
            <ul className="flex flex-wrap gap-2.5 md:col-span-9">
              {skills
                .filter((s) => s.category === category)
                .map((skill) => (
                  <li
                    key={skill.name}
                    className="group/skill inline-flex items-center gap-2.5 rounded-full border border-line bg-white/[0.02] py-2 pr-4 pl-3 text-[0.9375rem] transition-colors duration-300 hover:border-line-strong hover:bg-white/[0.05]"
                  >
                    <span className="text-fg-muted transition-colors duration-300 group-hover/skill:text-amber">
                      <SkillIcon icon={skill.icon} size={18} />
                    </span>
                    {names[skill.name] ?? skill.name}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
