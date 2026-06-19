'use client'

import type { Profile } from '@/types'
import { User } from 'lucide-react'
import { useLang } from '@/components/Providers'

interface Props {
  profile: Profile | null
}

export default function AboutSection({ profile }: Props) {
  const { lang, t } = useLang()

  return (
    <section id="about" className="py-24 px-6">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center gap-3 mb-12">
          <User className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="section-title">{t('about_title')}</h2>
        </div>

        <div className="glass rounded-2xl p-8 md:p-12">
          <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed whitespace-pre-line">
            {lang === 'en'
              ? (profile?.bio_en ?? profile?.bio ?? t('footer_desc'))
              : (profile?.bio ?? t('footer_desc'))}
          </p>

          <div className="mt-8 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-3xl font-black gradient-text">4+</p>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('about_exp')}</p>
            </div>
            <div>
              <p className="text-3xl font-black gradient-text">7+</p>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('about_proj')}</p>
            </div>
            <div>
              <p className="text-3xl font-black gradient-text">15+</p>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('about_tech')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
