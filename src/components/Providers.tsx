'use client'

import { ThemeProvider } from 'next-themes'
import { createContext, useContext, useState, useEffect } from 'react'

type Language = 'id' | 'en'

const DICT = {
  id: {
    hero_available: 'Available for new opportunities',
    hero_see_exp: 'Lihat Pengalaman',
    hero_contact: 'Hubungi Saya',
    about_title: 'Tentang Saya',
    about_exp: 'Tahun Pengalaman',
    about_proj: 'Proyek Selesai',
    about_tech: 'Teknologi Dikuasai',
    exp_title: 'Pengalaman',
    edu_title: 'Pendidikan',
    edu_present: 'Sekarang',
    skill_title: 'Keahlian',
    nav_home: 'Beranda',
    nav_about: 'Tentang',
    nav_exp: 'Pengalaman',
    nav_edu: 'Pendidikan',
    nav_skill: 'Keahlian',
    footer_desc: 'Data tidak tersedia.'
  },
  en: {
    hero_available: 'Available for new opportunities',
    hero_see_exp: 'View Experience',
    hero_contact: 'Contact Me',
    about_title: 'About Me',
    about_exp: 'Years Experience',
    about_proj: 'Completed Projects',
    about_tech: 'Technologies Mastered',
    exp_title: 'Experience',
    edu_title: 'Education',
    edu_present: 'Present',
    skill_title: 'Skills',
    nav_home: 'Home',
    nav_about: 'About',
    nav_exp: 'Experience',
    nav_edu: 'Education',
    nav_skill: 'Skills',
    footer_desc: 'Data unavailable.'
  }
}

interface LangContextProps {
  lang: Language
  setLang: (lang: Language) => void
  t: (key: keyof typeof DICT.id) => string
}

const LangContext = createContext<LangContextProps>({
  lang: 'id',
  setLang: () => {},
  t: (key) => DICT.id[key],
})

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('id')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const savedLang = localStorage.getItem('app_lang') as Language
    if (savedLang && (savedLang === 'id' || savedLang === 'en')) {
      setLangState(savedLang)
    }
  }, [])

  const setLang = (newLang: Language) => {
    setLangState(newLang)
    localStorage.setItem('app_lang', newLang)
  }

  const t = (key: keyof typeof DICT.id) => {
    return DICT[lang][key] || key
  }

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <LangContext.Provider value={{ lang: 'id', setLang, t: (k) => DICT.id[k] }}>
          {children}
        </LangContext.Provider>
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <LangContext.Provider value={{ lang, setLang, t }}>
        {children}
      </LangContext.Provider>
    </ThemeProvider>
  )
}

export const useLang = () => useContext(LangContext)
