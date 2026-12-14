'use client'

import { useTheme } from 'next-themes'
import { useLang } from '@/components/Providers'
import { Sun, Moon, Languages } from 'lucide-react'
import { useSyncExternalStore } from 'react'
const subscribe = () => () => {}

export default function ThemeLangToggle() {
  const { theme, setTheme } = useTheme()
  const { lang, setLang } = useLang()
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  if (!mounted) return null

  return (
    <div className="flex items-center gap-2">
      {/* Theme Toggle */}
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="p-2 glass rounded-full text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
        aria-label="Toggle Theme"
      >
        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      {/* Language Toggle */}
      <button
        onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
        className="flex items-center gap-1.5 px-3 py-1.5 glass rounded-full text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
        aria-label="Toggle Language"
      >
        <Languages className="w-4 h-4" />
        <span className="uppercase">{lang}</span>
      </button>
    </div>
  )
}
