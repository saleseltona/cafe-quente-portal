import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { draftMode } from 'next/headers'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { ExternalLink, MapPin } from 'lucide-react'
import { getPostBySlug, getSettings, listPosts } from '@/lib/payload'
import { asAuthors, asCategory, asMedia, asMunicipality, asTags, postHref } from '@/lib/relations'
import { formatDate, readingMinutes } from '@/lib/format'
import { absoluteUrl } from '@/lib/site'
import { CategoryBadge } from '@/components/CategoryBadge'
import { postImage } from '@/lib/images'
import { Cover } from '@/components/Cover'
import { ShareButtons } from '@/components/ShareButtons'
import { ViewTracker } from '@/components/ViewTracker'
import { AdSlot } from '@/components/AdSlot'
import { MostRead } from '@/components/MostRead'
import { StackCard } from '@/components/PostCard'

export const revalidate = 300

type Params = Promise<{ categoria: string; slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return {}
  const media = asMedia(post.heroImage)
  const title = post.metaTitle || post.title
  const description = post.metaDescription || post.excerpt || post.subtitle || undefined
  const url = postHref(post)
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title,
      description,
      url,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      section: asCategory(post.category)?.name,
      authors: asAuthors(post.authors).map((a) => a.name),
      images: [{ url: media?.sizes?.og?.url || media?.url || postImage(post, 'hero')?.src || `/og?title=${encodeURIComponent(post.title)}`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

const splitContent = (content: unknown, after = 3) => {
  const state = content as SerializedEditorState | null
  const children = state?.root?.children ?? []
  if (children.length <= after + 1) return [state, null] as const
  const mk = (c: typeof children) => ({ ...state!, root: { ...state!.root, children: c } }) as SerializedEditorState
  return [mk(children.slice(0, after)), mk(children.slice(after))] as const
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { categoria, slug } = await params
  const { isEnabled: draft } = await draftMode()
  const post = await getPostBySlug(slug, draft)
  if (!post) notFound()
  const category = asCategory(post.category)
  if (category?.slug && category.slug !== categoria) permanentRedirect(postHref(post))

  const settings = await getSettings()
  const authors = asAuthors(post.authors)
  const tags = asTags(post.tags)
  const municipality = asMunicipality(post.municipality)
  const media = asMedia(post.heroImage)
  const url = absoluteUrl(postHref(post))
  const related = category ? (await listPosts({ categoryId: category.id, limit: 3, exclude: [post.id] })).docs : []
  const [first, rest] = splitContent(post.content)
  const youtubeId = post.videoUrl?.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)?.[1]
  const updated = post.updatedAt && post.publishedAt && new Date(post.updatedAt).getTime() - new Date(post.publishedAt).getTime() > 30 * 60e3

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.excerpt || post.subtitle || undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: url,
    articleSection: category?.name,
    image: media?.url ? [absoluteUrl(media.url)] : post.imageUrl ? [postImage(post, 'hero')!.src] : undefined,
    author: authors.map((a) => ({ '@type': 'Person', name: a.name, url: absoluteUrl(`/autor/${a.slug}`) })),
    publisher: { '@type': 'NewsMediaOrganization', name: settings.siteName ?? 'Café Quente', logo: { '@type': 'ImageObject', url: absoluteUrl('/logo.webp') } },
  }

  return (
    <article className="wrap pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <ViewTracker id={post.id} />
      {draft && <p className="mb-4 rounded-lg border-2 border-[var(--ink)] bg-[var(--color-ambar)] px-4 py-2 text-sm font-bold text-[var(--color-cafe)]">Pré-visualização de rascunho</p>}

      <header className="mx-auto max-w-[880px] text-center">
        <nav aria-label="Trilha" className="mb-5 flex flex-wrap items-center justify-center gap-2">
          <CategoryBadge category={category} />
          {post.breaking && <span className="badge" style={{ ['--badge-bg' as string]: '#d2462b', ['--badge-fg' as string]: '#fff' }}>Urgente</span>}
          {post.exclusive && <span className="badge" style={{ ['--badge-bg' as string]: '#3b2112', ['--badge-fg' as string]: '#faf5e9' }}>Exclusivo</span>}
        </nav>
        {post.kicker && !(post.exclusive && /exclusivo/i.test(post.kicker)) && <p className="kicker mb-3 text-[var(--color-ambar)]">{post.kicker}</p>}
        <h1 className="headline-xl text-[2.2rem] sm:text-[3rem] lg:text-[3.6rem]">{post.title}</h1>
        {post.subtitle && <p className="mx-auto mt-5 max-w-[60ch] font-serif text-[1.2rem] leading-snug text-[var(--ink-soft)] sm:text-[1.35rem]">{post.subtitle}</p>}
        <div className="mt-6 flex flex-col items-center gap-4 border-y-2 border-[var(--rule)] py-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3 text-left">
            {authors[0] && (
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[var(--color-cafe)] bg-[var(--color-ambar)] text-lg font-extrabold text-[var(--color-cafe)]" style={{ fontFamily: 'var(--font-display)' }} aria-hidden>
                {authors[0].name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
              </span>
            )}
            <div className="text-sm">
              <p className="font-extrabold">
                {authors.length ? authors.map((a, i) => (
                  <span key={a.id}>{i > 0 && ' e '}<Link href={`/autor/${a.slug}`} className="hover:underline">{a.name}</Link></span>
                )) : 'Redação Café Quente'}
              </p>
              <p className="text-[0.78rem] text-[var(--ink-soft)]">
                <time dateTime={post.publishedAt ?? undefined}>{formatDate(post.publishedAt)}</time>
                {updated && <> · Atualizado em {formatDate(post.updatedAt)}</>} · {readingMinutes(post.content)} min de leitura
              </p>
            </div>
          </div>
          <ShareButtons url={url} title={post.title} compact />
        </div>
      </header>

      <figure className="mx-auto mt-8 max-w-[1100px]">
        {youtubeId ? (
          <div className="pop overflow-hidden">
            <iframe className="aspect-video w-full" src={`https://www.youtube-nocookie.com/embed/${youtubeId}`} title={post.title} loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        ) : (
          <div className="pop overflow-hidden">
            {media?.url ? (
              <div className="relative aspect-[16/9]">
                <Image src={media.sizes?.hero?.url || media.url} alt={media.alt} fill priority sizes="(min-width: 1100px) 1100px, 100vw" className="object-cover" />
              </div>
            ) : (
              <Cover post={post} size="hero" compact className="aspect-[16/9] md:aspect-[21/9]" priority />
            )}
          </div>
        )}
        {!youtubeId && (media ? (media.caption || media.credit) && (
          <figcaption className="mt-2 text-[0.78rem] text-[var(--ink-soft)]">
            {media.caption} {media.credit && <span className="font-semibold">Foto: {media.credit}</span>}
          </figcaption>
        ) : (
          <figcaption className="mt-2 text-[0.78rem] text-[var(--ink-soft)]">
            {post.imageUrl ? <>Imagem ilustrativa.{post.imageCredit && <span className="font-semibold"> Foto: {post.imageCredit}</span>}</> : 'Ilustração automática da editoria.'}
          </figcaption>
        ))}
      </figure>

      <div className="mx-auto mt-10 grid max-w-[1100px] gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="prose-cafe mx-auto max-w-[680px]">
            {first && <RichText data={first} disableContainer />}
          </div>
          {rest && (
            <>
              <AdSlot position="materia" className="my-8" />
              <div className="prose-cafe continua mx-auto max-w-[680px]">
                <RichText data={rest} disableContainer />
              </div>
            </>
          )}
          <footer className="mx-auto mt-10 max-w-[680px] space-y-5">
            {post.sourceUrl && /^https?:\/\//.test(post.sourceUrl) && (
              <p className="flex items-center gap-2 text-sm">
                <span className="kicker text-[var(--ink-soft)]">Fonte</span>
                <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 font-semibold underline decoration-[var(--color-ambar)] decoration-2 underline-offset-2">
                  {new URL(post.sourceUrl).hostname.replace('www.', '')} <ExternalLink size={13} />
                </a>
              </p>
            )}
            {(tags.length > 0 || municipality) && (
              <div className="flex flex-wrap items-center gap-2">
                {municipality && (
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-[var(--ink)] bg-[var(--paper-2)] px-3 py-1 text-xs font-bold">
                    <MapPin size={12} strokeWidth={3} /> {municipality.name}
                  </span>
                )}
                {tags.map((t) => (
                  <Link key={t.id} href={`/busca?q=${encodeURIComponent(t.name)}`} className="rounded-full border-2 border-[var(--ink)] px-3 py-1 text-xs font-bold hover:bg-[var(--color-ambar)] hover:text-[var(--color-cafe)]">
                    #{t.name}
                  </Link>
                ))}
              </div>
            )}
            <div className="rounded-2xl border-2 border-dashed border-[var(--ink)] p-5">
              <ShareButtons url={url} title={post.title} />
            </div>
          </footer>
        </div>
        <aside className="space-y-8">
          <div className="lg:sticky lg:top-16 space-y-8">
            <AdSlot position="lateral" />
            <MostRead />
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mx-auto mt-16 max-w-[1100px] border-t-[3px] border-[var(--ink)] pt-8" aria-label="Leia também">
          <h2 className="headline-xl mb-6 text-[1.9rem] uppercase">Leia também</h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {related.map((p) => (
              <StackCard key={p.id} post={p} headingSize="sm" />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
