import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAuthorBySlug, listPosts } from '@/lib/payload'
import { RowCard } from '@/components/PostCard'
import { Pagination } from '@/components/Pagination'

export const revalidate = 300

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ pagina?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getAuthorBySlug((await params).slug)
  return a ? { title: a.name, description: a.bio ?? undefined } : {}
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const author = await getAuthorBySlug((await params).slug)
  if (!author) notFound()
  const page = Math.max(1, Number((await searchParams).pagina) || 1)
  const res = await listPosts({ authorId: author.id, limit: 15, page })
  const initials = author.name.split(' ').map((w) => w[0]).slice(0, 2).join('')
  return (
    <div className="wrap max-w-[900px] pt-12">
      <header className="pop flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
        <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full border-[3px] border-[var(--color-cafe)] bg-[var(--color-ambar)] text-4xl font-extrabold text-[var(--color-cafe)]" style={{ fontFamily: 'var(--font-display)' }} aria-hidden>
          {initials}
        </span>
        <div>
          <p className="kicker text-[var(--color-ambar)]">{author.jobTitle}</p>
          <h1 className="headline-xl text-[2.4rem]">{author.name}</h1>
          {author.bio && <p className="mt-2 font-serif text-lg leading-snug text-[var(--ink-soft)]">{author.bio}</p>}
        </div>
      </header>
      <h2 className="kicker mt-10 border-b-2 border-[var(--ink)] pb-2">{res.totalDocs} matérias publicadas</h2>
      <div className="divide-y-2 divide-[var(--rule)]">
        {res.docs.map((p) => (
          <RowCard key={p.id} post={p} />
        ))}
      </div>
      <Pagination page={page} totalPages={res.totalPages} base={`/autor/${author.slug}`} />
    </div>
  )
}
