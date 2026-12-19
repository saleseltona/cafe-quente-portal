import type { Metadata } from 'next'
import { Search } from 'lucide-react'
import { searchPosts } from '@/lib/payload'
import { RowCard } from '@/components/PostCard'
import { Pagination } from '@/components/Pagination'

export const metadata: Metadata = { title: 'Busca', robots: { index: false } }

type Props = { searchParams: Promise<{ q?: string; pagina?: string }> }

export default async function SearchPage({ searchParams }: Props) {
  const { q = '', pagina } = await searchParams
  const page = Math.max(1, Number(pagina) || 1)
  const perPage = 12
  const { docs, total } = q ? await searchPosts(q, page, perPage) : { docs: [], total: 0 }
  return (
    <div className="wrap max-w-[860px] pt-12">
      <h1 className="headline-xl text-[2.6rem] uppercase md:text-[3.4rem]">Buscar</h1>
      <form action="/busca" role="search" className="pop mt-6 flex items-center gap-3 px-5 py-3 focus-within:shadow-[6px_6px_0_0_var(--ink)]">
        <Search size={22} strokeWidth={2.6} />
        <input name="q" defaultValue={q} autoFocus={!q} placeholder="Digite um assunto, nome ou cidade" aria-label="Termo de busca" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-[var(--ink-soft)]" maxLength={120} />
        <button type="submit" className="rounded-full border-2 border-[var(--color-cafe)] bg-[var(--color-ambar)] px-5 py-2 text-sm font-extrabold text-[var(--color-cafe)]">Buscar</button>
      </form>
      <p className="mt-3 text-sm text-[var(--ink-soft)]">A busca ignora acentos e entende variações das palavras (ex.: “vereador” encontra “vereadores”).</p>
      {q && (
        <p className="kicker mt-10 border-b-2 border-[var(--ink)] pb-2">
          {total} {total === 1 ? 'resultado' : 'resultados'} para “{q}”
        </p>
      )}
      <div className="divide-y-2 divide-[var(--rule)]">
        {docs.map((p) => (
          <RowCard key={p.id} post={p} />
        ))}
      </div>
      {q && !docs.length && <p className="py-16 text-center font-serif text-xl text-[var(--ink-soft)]">Nada encontrado. Tente outra palavra.</p>}
      <Pagination page={page} totalPages={Math.ceil(total / perPage)} base={`/busca?q=${encodeURIComponent(q)}`} />
    </div>
  )
}
