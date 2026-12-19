import Image from 'next/image'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { getCategories, getSettings } from '@/lib/payload'
import { longToday } from '@/lib/format'
import { ThemeToggle } from './ThemeToggle'
import { MobileMenu } from './MobileMenu'
import { SocialIcon } from './SocialIcons'

const PRIMARY = ['sao-luis', 'maranhao', 'politica', 'policia', 'saude', 'educacao', 'economia', 'esportes', 'cultura']

export async function Header() {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()])
  const editorias = categories.filter((c) => c.kind !== 'secao' && c.showInMenu)
  const secoes = categories.filter((c) => c.kind === 'secao' && c.showInMenu)
  const primary = PRIMARY.map((s) => editorias.find((c) => c.slug === s)).filter(Boolean) as typeof editorias
  const more = editorias.filter((c) => !PRIMARY.includes(c.slug ?? ''))
  const social = settings.social ?? {}
  const wa = social.whatsapp ? `https://wa.me/${social.whatsapp.replace(/\D/g, '')}` : null

  return (
    <>
    <header className="relative z-40">
      {/* Barra de utilidades */}
      <div className="bg-[var(--color-cafe)] text-[var(--color-creme)]">
        <div className="wrap flex h-9 items-center justify-between gap-4 text-[0.72rem] font-semibold">
          <p className="truncate capitalize">{longToday()} · São Luís, MA</p>
          <div className="flex items-center gap-3">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 rounded-full bg-[var(--color-ambar)] px-3 py-1 text-[var(--color-cafe)] sm:inline-flex">
                <SocialIcon name="whatsapp" size={13} /> Envie sua pauta
              </a>
            )}
            {(['instagram', 'facebook', 'youtube', 'tiktok'] as const).map((k) =>
              social[k] ? (
                <a key={k} href={social[k]!} target="_blank" rel="noopener noreferrer" aria-label={k} className="opacity-80 hover:text-[var(--color-ambar)] hover:opacity-100">
                  <SocialIcon name={k} size={15} />
                </a>
              ) : null,
            )}
          </div>
        </div>
      </div>

      {/* Cabeçalho com logo */}
      <div className="halftone border-b-[3px] border-[var(--ink)]">
        <div className="wrap flex items-center justify-between gap-4 py-4 md:py-5">
          <Link href="/" className="group flex items-center gap-3 md:gap-4" aria-label="Café Quente, página inicial">
            <Image src="/logo.webp" alt="" width={84} height={84} priority className="h-12 w-12 shrink-0 rounded-full sm:h-14 sm:w-14 border-[3px] border-[var(--color-cafe)] shadow-[3px_3px_0_0_var(--color-cafe)] transition group-hover:rotate-[-8deg] md:h-[84px] md:w-[84px]" />
            <span className="leading-none">
              <span className="headline-xl block whitespace-nowrap text-[1.55rem] uppercase tracking-[-0.02em] sm:text-[2rem] md:text-[3.2rem]">
                Café <span className="text-[var(--color-ambar)] [-webkit-text-stroke:1.5px_var(--color-cafe)]">Quente</span>
              </span>
              <span className="kicker mt-1 block text-[0.62rem] text-[var(--ink-soft)] md:text-[0.72rem]">{settings.tagline ?? 'com Rogério Cafeteira'}<span className="hidden sm:inline"> · Notícias do Maranhão</span></span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <form action="/busca" role="search" className="hidden items-center gap-2 rounded-full border-2 border-[var(--ink)] bg-[var(--paper)] px-4 py-2 focus-within:shadow-[3px_3px_0_0_var(--ink)] md:flex">
              <Search size={17} strokeWidth={2.6} />
              <input name="q" placeholder="Buscar no Café Quente" aria-label="Buscar notícias" className="w-44 bg-transparent text-sm font-medium outline-none placeholder:text-[var(--ink-soft)] lg:w-56" />
            </form>
            <Link href="/busca" aria-label="Buscar" className="grid h-10 w-10 place-items-center rounded-full border-2 border-[var(--ink)] md:hidden">
              <Search size={18} strokeWidth={2.6} />
            </Link>
            <ThemeToggle />
            <MobileMenu editorias={editorias.map((c) => ({ name: c.name, slug: c.slug! }))} secoes={secoes.map((c) => ({ name: c.name, slug: c.slug! }))} />
          </div>
        </div>
      </div>

    </header>
      {/* Menu de editorias */}
      <nav aria-label="Editorias" className="sticky top-0 z-40 hidden border-b-2 border-[var(--ink)] bg-[var(--paper)]/95 backdrop-blur lg:block">
        <div className="wrap flex h-12 items-center justify-between gap-6">
          <ul className="flex items-center gap-4 whitespace-nowrap text-[0.76rem] font-extrabold uppercase tracking-[0.05em] xl:gap-5">
            {primary.map((c) => (
              <li key={c.id}>
                <Link href={`/${c.slug}`} className="relative py-3 transition hover:text-[var(--color-ambar)]">{c.name}</Link>
              </li>
            ))}
            {more.length > 0 && (
              <li className="group relative">
                <button type="button" className="py-3 uppercase hover:text-[var(--color-ambar)]" aria-haspopup="true">Mais ▾</button>
                <ul className="pop invisible absolute left-0 top-full z-50 mt-1 grid w-56 gap-1 p-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {more.map((c) => (
                    <li key={c.id}>
                      <Link href={`/${c.slug}`} className="block rounded px-2 py-1.5 normal-case tracking-normal hover:bg-[var(--color-ambar)] hover:text-[var(--color-cafe)]">{c.name}</Link>
                    </li>
                  ))}
                </ul>
              </li>
            )}
          </ul>
          <ul className="hidden items-center gap-2 xl:flex">
            {secoes.filter((c) => ['cafezinho', 'colunas', 'podcast'].includes(c.slug ?? '')).map((c) => (
              <li key={c.id}>
                <Link href={`/${c.slug}`} className="whitespace-nowrap rounded-full border-2 border-[var(--ink)] px-3 py-1 text-[0.7rem] font-extrabold uppercase tracking-[0.06em] transition hover:bg-[var(--color-ambar)] hover:text-[var(--color-cafe)]">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Menu horizontal no celular */}
      <nav aria-label="Editorias" className="scrollbar-none overflow-x-auto border-b-2 border-[var(--ink)] bg-[var(--paper)] lg:hidden">
        <ul className="flex w-max items-center gap-4 px-4 py-2.5 text-[0.75rem] font-extrabold uppercase tracking-[0.06em]">
          {[...secoes.slice(0, 1), ...primary, ...secoes.slice(1)].map((c) => (
            <li key={c.id}>
              <Link href={`/${c.slug}`} className="whitespace-nowrap">{c.name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
