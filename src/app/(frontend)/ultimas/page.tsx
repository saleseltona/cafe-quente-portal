import type { Metadata } from 'next'
import { listPosts } from '@/lib/payload'
import { RowCard } from '@/components/PostCard'
import { Pagination } from '@/components/Pagination'
import { MostRead } from '@/components/MostRead'

export const revalidate = 120
export const metadata: Metadata = { title: 'Últimas notícias', alternates: { canonical: '/ultimas' } }

export default async function LatestPage({ searchParams }: { searchParams: Promise<{ pagina?: string }> }) {
  const { pagina } = await searchParams
  const page = Math.max(1, Number(pagina) || 1)
  const res = await listPosts({ limit: 20, page })
  return (
    <div className="wrap pt-12">
      <h1 className="headline-xl border-b-[3px] border-[var(--ink)] pb-3 text-[2.6rem] uppercase md:text-[3.4rem]">Últimas notícias</h1>
      <div className="mt-4 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="divide-y-2 divide-[var(--rule)]">
          {res.docs.map((p) => (
            <RowCard key={p.id} post={p} />
          ))}
        </div>
        <aside><MostRead /></aside>
      </div>
      <Pagination page={page} totalPages={res.totalPages} base="/ultimas" />
    </div>
  )
}
