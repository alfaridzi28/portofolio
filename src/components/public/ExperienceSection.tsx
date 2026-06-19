'use client'

import type { Experience } from '@/types'
import { Briefcase, Circle } from 'lucide-react'
import { useLang } from '@/components/Providers'

interface Props {
  experiences: Experience[]
}



export default function ExperienceSection({ experiences }: Props) {
  const { lang, t } = useLang()

  function formatDateLocale(dateStr: string | null): string {
    if (!dateStr) return t('edu_present')
    return new Date(dateStr).toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
      year: 'numeric',
      month: 'long',
    })
  }

  return (
    <section id="experience" className="py-24 px-6 bg-slate-100/50 dark:bg-slate-900/50 transition-colors">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center gap-3 mb-12">
          <Briefcase className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="section-title">{t('exp_title')}</h2>
        </div>

        <div className="relative">
          {/* Vertical timeline line */}
          <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-indigo-500 via-purple-500 to-transparent" />

          <div className="space-y-10 pl-12">
            {experiences.map((exp) => (
              <div key={exp.id} className="relative group">
                {/* Timeline dot */}
                <div className="absolute -left-[2.35rem] top-1.5 w-3 h-3 rounded-full bg-indigo-500 ring-4 ring-slate-100 dark:ring-slate-950 group-hover:scale-125 transition-transform" />

                <div className="glass rounded-2xl p-6 hover:bg-white/10 transition-all duration-300">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{exp.company}</h3>
                      <p className="text-indigo-600 dark:text-indigo-400 font-semibold">
                        {lang === 'en' ? (exp.role_en ?? exp.role) : exp.role}
                      </p>
                    </div>
                    <span className="text-sm text-slate-500 dark:text-slate-400 glass rounded-full px-3 py-1 whitespace-nowrap self-start sm:self-auto">
                      {formatDateLocale(exp.start_date)} — {formatDateLocale(exp.end_date)}
                    </span>
                  </div>

                  {/* Description bullets */}
                  {(lang === 'en' && exp.description_en ? exp.description_en : exp.description)?.length > 0 && (
                    <ul className="space-y-2 mb-4">
                      {(lang === 'en' && exp.description_en ? exp.description_en : exp.description).map((item, idx) => (
                        <li key={idx} className="flex gap-3 text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                          <Circle className="w-1.5 h-1.5 mt-2 shrink-0 fill-indigo-400 text-indigo-400" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Tech stack badges */}
                  {exp.tech_stack?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
                      {exp.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="text-xs font-medium bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 rounded-full px-3 py-1"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
