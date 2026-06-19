'use client'

import type { Skill } from '@/types'
import { Zap } from 'lucide-react'
import { useLang } from '@/components/Providers'

interface Props {
  skills: Skill[]
}

const CATEGORY_COLORS: Record<string, string> = {
  Language:  'from-blue-500/10 to-blue-600/5 border-blue-500/30 text-blue-700 dark:text-blue-300',
  Framework: 'from-purple-500/10 to-purple-600/5 border-purple-500/30 text-purple-700 dark:text-purple-300',
  Database:  'from-emerald-500/10 to-emerald-600/5 border-emerald-500/30 text-emerald-700 dark:text-emerald-300',
  Tool:      'from-amber-500/10 to-amber-600/5 border-amber-500/30 text-amber-700 dark:text-amber-300',
}

export default function SkillsSection({ skills }: Props) {
  const { t } = useLang()

  // Group by category
  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = []
    acc[skill.category].push(skill)
    return acc
  }, {})

  return (
    <section id="skills" className="py-24 px-6 bg-slate-100/50 dark:bg-slate-900/50 transition-colors">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center gap-3 mb-12">
          <Zap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="section-title">{t('skill_title')}</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {Object.entries(grouped).map(([category, items]) => {
            const colorClass =
              CATEGORY_COLORS[category] ??
              'from-slate-500/10 to-slate-600/5 border-slate-500/30 text-slate-700 dark:text-slate-300'

            return (
              <div key={category} className="glass rounded-2xl p-6">
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4 text-sm uppercase tracking-widest">
                  {category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <span
                      key={skill.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border bg-gradient-to-br ${colorClass} transition-transform hover:scale-105`}
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
