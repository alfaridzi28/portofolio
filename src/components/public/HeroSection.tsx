'use client'

import type { Profile } from '@/types'
import { MapPin, Mail, Phone, Code2, ArrowDown } from 'lucide-react'
import { useLang } from '@/components/Providers'

interface Props {
  profile: Profile | null
}

export default function HeroSection({ profile }: Props) {
  const { lang, t } = useLang()

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Animated background blobs */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-600/10 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 -z-10 opacity-10"
        style={{
          backgroundImage: `linear-gradient(rgba(99,102,241,0.3) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(99,102,241,0.3) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="container mx-auto px-6 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8 text-sm text-indigo-300">
          <Code2 className="w-4 h-4" />
          <span>{t('hero_available')}</span>
        </div>

        {/* Name */}
        <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight">
          <span className="text-slate-900 dark:text-white">Muhammad Yusuf</span>
          <br />
          <span className="gradient-text">Rifqi Al Faridzi</span>
        </h1>

        {/* Role */}
        <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-6 font-medium tracking-widest uppercase">
          {lang === 'en' ? (profile?.role_en ?? profile?.role ?? 'IT Programmer') : (profile?.role ?? 'IT Programmer')}
        </p>

        {/* Contact chips */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12 text-sm text-slate-700 dark:text-slate-400">
          {profile?.phone && (
            <a
              href={`tel:${profile.phone}`}
              className="flex items-center gap-1.5 glass rounded-full px-3 py-1.5 hover:text-indigo-300 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              {profile.phone}
            </a>
          )}
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              className="flex items-center gap-1.5 glass rounded-full px-3 py-1.5 hover:text-indigo-300 transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              {profile.email}
            </a>
          )}
          {profile?.address && (
            <span className="flex items-center gap-1.5 glass rounded-full px-3 py-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Karawang, Jawa Barat
            </span>
          )}
          {profile?.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 glass rounded-full px-3 py-1.5 hover:text-indigo-300 transition-colors"
            >
              LinkedIn
            </a>
          )}
          {profile?.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 glass rounded-full px-3 py-1.5 hover:text-indigo-300 transition-colors"
            >
              GitHub
            </a>
          )}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#experience"
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25"
          >
            {t('hero_see_exp')}
          </a>
          <a
            href={`mailto:${profile?.email}`}
            className="px-8 py-3.5 glass text-slate-800 dark:text-white rounded-xl font-semibold hover:bg-slate-200 dark:hover:bg-white/10 transition-all duration-300 hover:scale-105"
          >
            {t('hero_contact')}
          </a>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ArrowDown className="w-5 h-5 text-slate-500" />
        </div>
      </div>
    </section>
  )
}
