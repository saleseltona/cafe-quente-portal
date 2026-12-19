import Image from 'next/image'
import Link from 'next/link'
import { getCategories, getSettings } from '@/lib/payload'
import { SocialIcon } from './SocialIcons'

export async function Footer() {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()])
  const editorias = categories.filter((c) => c.kind !== 'secao')
  const secoes = categories.filter((c) => c.kind === 'secao')
  const social = settings.social ?? {}
  const wa = social.whatsapp ? `https://wa.me/${social.whatsapp.replace(/\D/g, '')}` : null
  return (
    <footer className="mt-20 border-t-[3px] border-[var(--color-cafe)] bg-[var(--color-cafe)] text-[var(--color-creme)]">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.3fr_2fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.webp" alt="" width={64} height={64} className="rounded-full border-2 border-[var(--color-ambar)]" />
            <span className="headline-xl text-3xl uppercase">
              Café <span className="text-[var(--color-ambar)]">Quente</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs font-serif text-[0.98rem] leading-snug text-[#e6d6bd]">{settings.description}</p>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-[var(--color-creme)] bg-[var(--color-ambar)] px-4 py-2 text-sm font-extrabold text-[var(--color-cafe)] shadow-[3px_3px_0_0_var(--color-creme)] transition hover:-translate-y-0.5">
              <SocialIcon name="whatsapp" size={16} /> Envie sua pauta ou denúncia
            </a>
          )}
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <p className="kicker mb-3 text-[var(--color-ambar)]">Editorias</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[0.92rem] font-semibold">
              {editorias.map((c) => (
                <li key={c.id}><Link href={`/${c.slug}`} className="hover:text-[var(--color-ambar)]">{c.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="kicker mb-3 text-[var(--color-ambar)]">Café Quente</p>
            <ul className="grid gap-1.5 text-[0.92rem] font-semibold">
              {secoes.map((c) => (
                <li key={c.id}><Link href={`/${c.slug}`} className="hover:text-[var(--color-ambar)]">{c.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div>
          <p className="kicker mb-3 text-[var(--color-ambar)]">Institucional</p>
          <ul className="grid gap-1.5 text-[0.92rem] font-semibold">
            <li><Link href="/quem-somos" className="hover:text-[var(--color-ambar)]">Quem somos</Link></li>
            <li><Link href="/fale-conosco" className="hover:text-[var(--color-ambar)]">Fale conosco</Link></li>
            <li><Link href="/anuncie" className="hover:text-[var(--color-ambar)]">Anuncie</Link></li>
            <li><Link href="/politica-de-privacidade" className="hover:text-[var(--color-ambar)]">Política de privacidade</Link></li>
            <li><Link href="/termos-de-uso" className="hover:text-[var(--color-ambar)]">Termos de uso</Link></li>
            <li><Link href="/feed.xml" className="hover:text-[var(--color-ambar)]">RSS</Link></li>
          </ul>
          <div className="mt-5 flex gap-3">
            {(['instagram', 'facebook', 'youtube', 'tiktok'] as const).map((k) =>
              social[k] ? (
                <a key={k} href={social[k]!} target="_blank" rel="noopener noreferrer" aria-label={k} className="grid h-9 w-9 place-items-center rounded-full border-2 border-[var(--color-creme)] hover:bg-[var(--color-ambar)] hover:text-[var(--color-cafe)]">
                  <SocialIcon name={k} size={16} />
                </a>
              ) : null,
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-col gap-2 py-5 text-[0.75rem] text-[#cdb89b] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Café Quente. Todos os direitos reservados.</p>
          <p>São Luís · Maranhão</p>
        </div>
      </div>
    </footer>
  )
}
