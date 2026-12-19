'use client'
import Link from 'next/link'
import { Menu, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

type Item = { name: string; slug: string; kind?: string | null }

export function MobileMenu({ editorias, secoes }: { editorias: Item[]; secoes: Item[] }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Abrir menu" aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-full border-2 border-[var(--ink)] bg-[var(--color-ambar)] text-[var(--color-cafe)] lg:hidden">
        <Menu size={20} strokeWidth={2.6} />
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-black/50" aria-label="Fechar menu" onClick={() => setOpen(false)} />
          <nav className="relative ml-auto flex h-full w-[86%] max-w-sm flex-col overflow-y-auto border-l-[3px] border-[var(--ink)] bg-[var(--paper)] p-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="kicker">Menu</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Fechar menu" className="grid h-10 w-10 place-items-center rounded-full border-2 border-[var(--ink)]">
                <X size={20} strokeWidth={2.6} />
              </button>
            </div>
            <form action="/busca" className="mb-6 flex items-center gap-2 rounded-full border-2 border-[var(--ink)] px-4 py-2">
              <Search size={18} />
              <input name="q" placeholder="Buscar notícias" className="w-full bg-transparent text-base outline-none" aria-label="Buscar notícias" />
            </form>
            <p className="kicker mb-3 text-[var(--ink-soft)]">Editorias</p>
            <ul className="mb-6 grid grid-cols-2 gap-x-4 gap-y-2">
              {editorias.map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} className="headline text-lg hover:text-[var(--color-ambar)]">{c.name}</Link>
                </li>
              ))}
            </ul>
            <p className="kicker mb-3 text-[var(--ink-soft)]">Café Quente</p>
            <ul className="grid gap-2">
              {secoes.map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} className="headline text-lg hover:text-[var(--color-ambar)]">{c.name}</Link>
                </li>
              ))}
              <li><Link href="/ultimas" className="headline text-lg">Últimas notícias</Link></li>
            </ul>
          </nav>
        </div>
      )}
    </>
  )
}
