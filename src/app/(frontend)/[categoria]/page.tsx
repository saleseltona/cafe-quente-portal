import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCategoryBySlug, listPosts } from '@/lib/payload'
import { colorFor, iconFor } from '@/components/categoryMeta'
import { LeadCard, NoteCard, RowCard, StackCard } from '@/components/PostCard'
import { Pagination } from '@/components/Pagination'
import { AdSlot } from '@/components/AdSlot'
import { MostRead } from '@/components/MostRead'

export const revalidate = 300

type Props = { params: Promise<{ categoria: string }>; searchParams: Promise<{ pagina?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria } = await params
  const c = await getCategoryBySlug(categoria)
  if (!c) return {}
  return { title: c.name, description: c.description ?? `Notícias de ${c.name} no Café Quente.`, alternates: { canonical: `/${c.slug}` } }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { categoria } = await params
  const { pagina } = await searchParams
  const category = await getCategoryBySlug(categoria)
  if (!category) notFound()
  const page = Math.max(1, Number(pagina) || 1)
  const perPage = 13
  const res = await listPosts({ categoryId: category.id, limit: perPage, page })
  const col = colorFor(category.color)
  const Icon = iconFor(category.slug)
  const [lead, ...rest] = res.docs
  const isNotes = category.layout === 'notas'

  return (
    <>
      <section className="border-b-[3px] border-[var(--ink)]" style={{ background: col.bg, color: col.fg }}>
        <div className="halftone">
          <div className="wrap flex items-center justify-between gap-6 py-10 md:py-14">
            <div>
              <p className="kicker opacity-80">{category.kind === 'secao' ? 'Seção Café Quente' : 'Editoria'}</p>
              <h1 className="headline-xl mt-2 text-[2.8rem] uppercase md:text-[4.6rem]">{category.name}</h1>
              {category.description && <p className="mt-3 max-w-[55ch] font-serif text-lg leading-snug opacity-90">{category.description}</p>}
            </div>
            <span className="hidden h-32 w-32 shrink-0 rotate-[-6deg] place-items-center rounded-full border-[3px] border-[var(--color-cafe)] bg-[var(--color-creme)] text-[var(--color-cafe)] shadow-[5px_5px_0_0_var(--color-cafe)] md:grid">
              <Icon size={64} strokeWidth={1.8} />
            </span>
          </div>
        </div>
      </section>
      <div className="wrap pt-10">
        {!res.docs.length && <p className="py-20 text-center font-serif text-xl text-[var(--ink-soft)]">Ainda não há notícias publicadas nesta editoria.</p>}
        {isNotes ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {res.docs.map((p) => (
              <NoteCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          lead && (
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div>
                {page === 1 ? (
                  <>
                    <LeadCard post={lead} />
                    <div className="mt-12 grid gap-x-8 gap-y-10 border-t-[3px] border-[var(--ink)] pt-10 sm:grid-cols-2 lg:grid-cols-3">
                      {rest.slice(0, 6).map((p) => (
                        <StackCard key={p.id} post={p} headingSize="sm" />
                      ))}
                    </div>
                    <AdSlot position="home-meio" className="my-12" />
                    <div className="divide-y-2 divide-[var(--rule)]">
                      {rest.slice(6).map((p) => (
                        <RowCard key={p.id} post={p} />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="divide-y-2 divide-[var(--rule)]">
                    {res.docs.map((p) => (
                      <RowCard key={p.id} post={p} />
                    ))}
                  </div>
                )}
              </div>
              <aside className="space-y-8">
                <AdSlot position="lateral" />
                <MostRead />
              </aside>
            </div>
          )
        )}
        <Pagination page={page} totalPages={res.totalPages} base={`/${category.slug}`} />
      </div>
    </>
  )
}
