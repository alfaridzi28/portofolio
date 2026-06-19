'use client'

import type { Education } from '@/types'
import { GraduationCap } from 'lucide-react'
import { useLang } from '@/components/Providers'

interface Props {
  educations: Education[]
}

export default function EducationSection({ educations }: Props) {
  const { lang, t } = useLang()

  return (
    <section id="education" className="py-24 px-6">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center gap-3 mb-12">
          <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="section-title">{t('edu_title')}</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {educations.map((edu) => (
            <div
              key={edu.id}
              className="glass rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 group"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-500 mb-1">
                    {edu.start_year} — {edu.end_year ?? t('edu_present')}
                  </p>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug mb-1">
                    {lang === 'en' ? (edu.major_en ?? edu.major) : edu.major}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                    {lang === 'en' ? (edu.institution_en ?? edu.institution) : edu.institution}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
