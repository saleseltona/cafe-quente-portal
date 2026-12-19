import Link from 'next/link'
import { ArrowRight, Mic, Play } from 'lucide-react'
import type { Post } from '@/payload-types'
import { getCategories, getClient, listPosts } from '@/lib/payload'
import { asAuthors, postHref } from '@/lib/relations'
import { LeadCard, NoteCard, RowCard, StackCard, TimelineItem } from '@/components/PostCard'
import { SectionHeading } from '@/components/SectionHeading'
import { Ticker } from '@/components/Ticker'
import { AdSlot } from '@/components/AdSlot'
import { MostRead } from '@/components/MostRead'
import { Cover } from '@/components/Cover'
import { colorFor } from '@/components/categoryMeta'
import { timeAgo } from '@/lib/format'

export const revalidate = 120

export default async function HomePage() {
  const payload = await getClient()
  const [home, categories, latest] = await Promise.all([
    payload.findGlobal({ slug: 'home', depth: 2 }),
    getCategories(),
    listPosts({ limit: 30 }),
  ])
  const bySlug = (s: string) => categories.find((c) => c.slug === s)
  const used = new Set<number | string>()
  const take = (p?: Post | null) => {
    if (p) used.add(p.id)
    return p ?? null
  }

  const pinnedLead = typeof home.lead === 'object' ? (home.lead as Post) : null
  const lead = take(pinnedLead ?? latest.docs.find((p) => p.placement === 'manchete') ?? latest.docs[0])
  const pinned = (home.highlights ?? []).filter((p): p is Post => typeof p === 'object')
  const highlights = [...pinned, ...latest.docs.filter((p) => p.placement === 'destaque' && !pinned.some((x) => x.id === p.id))]
    .filter((p) => !used.has(p.id))
    .slice(0, 2)
    .map((p) => take(p)!) as Post[]
  const timeline = latest.docs.filter((p) => !used.has(p.id)).slice(0, 7)

  const cafezinho = bySlug('cafezinho')
  const colunas = bySlug('colunas')
  const podcast = bySlug('podcast')
  const analise = bySlug('analise')
  const [notes, columns, podcasts, analyses] = await Promise.all([
    cafezinho ? listPosts({ categoryId: cafezinho.id, limit: 4 }) : null,
    colunas ? listPosts({ categoryId: colunas.id, limit: 4 }) : null,
    podcast ? listPosts({ categoryId: podcast.id, limit: 3 }) : null,
    analise ? listPosts({ categoryId: analise.id, limit: 1 }) : null,
  ])
  const blockCats = categories.filter((c) => c.showOnHome && c.kind !== 'secao')
  const usedIds = [...used]
  const blocks = await Promise.all(blockCats.map(async (c) => ({ category: c, posts: (await listPosts({ categoryId: c.id, limit: 5, exclude: usedIds })).docs })))
  const politica = blocks.find((b) => b.category.slug === 'politica')
  const others = blocks.filter((b) => b !== politica && b.posts.length)

  return (
    <>
      <Ticker posts={latest.docs.slice(0, 10)} extra={home.tickerText} />
      <div className="wrap">
        <AdSlot position="topo" className="my-6" />

        {/* Capa: manchete, destaques e linha do tempo */}
        <section className="grid gap-8 border-b-[3px] border-[var(--ink)] pb-10 lg:grid-cols-12" aria-label="Destaques">
          <div className="lg:col-span-6">{lead && <LeadCard post={lead} />}</div>
          <div className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1 lg:border-l-2 lg:border-[var(--rule)] lg:pl-6">
            {highlights.map((p) => (
              <StackCard key={p.id} post={p} />
            ))}
          </div>
          <aside className="sm:col-span-2 lg:col-span-3 lg:border-l-2 lg:border-[var(--rule)] lg:pl-6" aria-labelledby="agora">
            <h2 id="agora" className="kicker mb-4 flex items-center gap-2">
              <span className="live-dot inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-vermelho)]" /> Agora
            </h2>
            <ol>
              {timeline.map((p) => (
                <TimelineItem key={p.id} post={p} />
              ))}
            </ol>
            <Link href="/ultimas" className="kicker mt-5 inline-flex items-center gap-1 hover:text-[var(--color-ambar)]">
              Todas as últimas <ArrowRight size={13} strokeWidth={3} />
            </Link>
          </aside>
        </section>

        {/* Cafezinho */}
        {notes && notes.docs.length > 0 && (
          <section className="py-12" aria-label="Cafezinho">
            <SectionHeading title="Cafezinho" href="/cafezinho" accent={colorFor(cafezinho?.color).bg}>
              <span className="hidden font-serif text-base font-normal normal-case italic tracking-normal text-[var(--ink-soft)] sm:inline">notas rápidas dos bastidores</span>
            </SectionHeading>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {notes.docs.map((p) => (
                <NoteCard key={p.id} post={p} />
              ))}
            </div>
          </section>
        )}

        {/* Política em destaque */}
        {politica && politica.posts.length > 0 && (
          <section className="pb-12" aria-label="Política">
            <SectionHeading title={politica.category.name} href={`/${politica.category.slug}`} accent={colorFor(politica.category.color).bg} />
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <StackCard post={politica.posts[0]} headingSize="lg" showExcerpt />
              </div>
              <div className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
                {politica.posts.slice(1, 3).map((p) => (
                  <StackCard key={p.id} post={p} headingSize="sm" />
                ))}
              </div>
              <div className="lg:col-span-3">
                <MostRead />
              </div>
            </div>
          </section>
        )}

        <AdSlot position="home-meio" className="mb-12" />

        {/* Análise + colunistas */}
        {((analyses && analyses.docs[0]) || (columns && columns.docs.length > 0)) && (
          <section className="mb-12 grid gap-8 lg:grid-cols-12" aria-label="Opinião e análise">
            {analyses?.docs[0] && (
              <Link href={postHref(analyses.docs[0])} className="group relative overflow-hidden rounded-[18px] border-[3px] border-[var(--color-cafe)] bg-[var(--color-cafe)] text-[var(--color-creme)] shadow-[7px_7px_0_0_var(--color-ambar)] lg:col-span-5">
                <Cover post={analyses.docs[0]} size="hero" compact className="aspect-[16/9] opacity-90 transition duration-500 group-hover:scale-[1.02]" />
                <div className="p-6">
                  <span className="badge" style={{ ['--badge-bg' as string]: '#e89219' }}>Café Quente Análise</span>
                  <h3 className="headline-xl mt-3 text-[1.9rem]">{analyses.docs[0].title}</h3>
                  {analyses.docs[0].subtitle && <p className="mt-2 font-serif text-[1.02rem] leading-snug text-[#e6d6bd]">{analyses.docs[0].subtitle}</p>}
                </div>
              </Link>
            )}
            {columns && columns.docs.length > 0 && (
              <div className="lg:col-span-7">
                <SectionHeading title="Colunas" href="/colunas" accent={colorFor(colunas?.color).bg} />
                <ul className="grid gap-5 sm:grid-cols-2">
                  {columns.docs.map((p) => {
                    const a = asAuthors(p.authors)[0]
                    return (
                      <li key={p.id} className="pop pop-hover p-5">
                        <div className="mb-3 flex items-center gap-3">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[var(--color-cafe)] bg-[var(--color-ambar)] font-display text-lg font-extrabold text-[var(--color-cafe)]" style={{ fontFamily: 'var(--font-display)' }} aria-hidden>
                            {a?.name?.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                          </span>
                          <div>
                            <p className="text-sm font-extrabold">{a?.name}</p>
                            <p className="text-[0.72rem] text-[var(--ink-soft)]">{a?.jobTitle}</p>
                          </div>
                        </div>
                        <Link href={postHref(p)}>
                          <h3 className="headline text-[1.15rem]"><span className="link-title">{p.title}</span></h3>
                        </Link>
                        <p className="mt-2 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[var(--ink-soft)]">{timeAgo(p.publishedAt)}</p>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Podcast */}
        {podcasts && podcasts.docs.length > 0 && (
          <section className="mb-14 overflow-hidden rounded-[22px] border-[3px] border-[var(--color-cafe)] bg-[var(--color-ambar)] text-[var(--color-cafe)] shadow-[7px_7px_0_0_var(--color-cafe)]" aria-label="Podcast">
            <div className="halftone grid gap-8 p-6 md:p-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <span className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--color-cafe)] bg-[var(--color-creme)] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.1em]">
                  <Mic size={14} strokeWidth={3} /> Café Quente Podcast
                </span>
                <h2 className="headline-xl mt-4 text-[2.4rem] uppercase md:text-[3rem]">Política sem açúcar, toda semana.</h2>
                <Link href="/podcast" className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-[var(--color-cafe)] bg-[var(--color-cafe)] px-5 py-2.5 text-sm font-extrabold text-[var(--color-creme)] transition hover:-translate-y-0.5">
                  Todos os episódios <ArrowRight size={16} strokeWidth={3} />
                </Link>
              </div>
              <ul className="grid gap-5 sm:grid-cols-3 lg:col-span-8">
                {podcasts.docs.map((p, i) => (
                  <li key={p.id}>
                    <Link href={postHref(p)} className="group block">
                      <div className="relative overflow-hidden rounded-xl border-[3px] border-[var(--color-cafe)] bg-[var(--color-creme)]">
                        <Cover post={p} size="card" compact className="aspect-square" />
                        <span className="absolute bottom-3 left-3 grid h-12 w-12 place-items-center rounded-full border-[3px] border-[var(--color-cafe)] bg-[var(--color-creme)] transition group-hover:scale-110">
                          <Play size={20} strokeWidth={3} fill="currentColor" />
                        </span>
                      </div>
                      <p className="kicker mt-3">Episódio {podcasts.docs.length - i + 40}</p>
                      <h3 className="headline mt-1 text-[1.05rem]">{p.title}</h3>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Blocos por editoria */}
        <div className="grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {others.map(({ category, posts }) => (
            <section key={category.id} aria-label={category.name}>
              <SectionHeading title={category.name} href={`/${category.slug}`} accent={colorFor(category.color).bg} />
              <StackCard post={posts[0]} headingSize="md" />
              <div className="mt-2 divide-y-2 divide-[var(--rule)]">
                {posts.slice(1, 4).map((p) => (
                  <RowCard key={p.id} post={p} showThumb={false} showBadge={false} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Regiões */}
        <section className="mt-16 rounded-[22px] border-[3px] border-[var(--ink)] p-6 md:p-8" aria-label="Pelo Maranhão">
          <h2 className="headline-xl text-[1.8rem] uppercase">Pelo Maranhão</h2>
          <p className="mt-1 font-serif text-[var(--ink-soft)]">Acompanhe as notícias por região.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {['sao-luis', 'imperatriz', 'maranhao', 'cidades', 'brasil', 'mundo'].map((s) => {
              const c = bySlug(s)
              if (!c) return null
              const col = colorFor(c.color)
              return (
                <Link key={s} href={`/${s}`} className="rounded-full border-[2.5px] border-[var(--color-cafe)] px-5 py-2.5 text-sm font-extrabold uppercase tracking-[0.06em] shadow-[3px_3px_0_0_var(--ink)] transition hover:-translate-y-0.5" style={{ background: col.bg, color: col.fg }}>
                  {c.name}
                </Link>
              )
            })}
          </div>
        </section>
      </div>
    </>
  )
}
