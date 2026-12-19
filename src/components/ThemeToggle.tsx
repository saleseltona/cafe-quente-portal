'use client'
import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null)
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  }, [])
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('cq-theme', next)
    } catch {}
    setTheme(next)
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
      className="grid h-10 w-10 place-items-center rounded-full border-2 border-[var(--ink)] bg-[var(--paper)] transition hover:-translate-y-0.5 hover:shadow-[2px_2px_0_0_var(--ink)]"
    >
      {theme === 'dark' ? <Sun size={18} strokeWidth={2.4} /> : <Moon size={18} strokeWidth={2.4} />}
    </button>
  )
}

/** Script inline que aplica o tema antes da pintura, evitando o "piscar" de cor. */
export const themeScript = `(function(){try{var t=localStorage.getItem('cq-theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}})()`
