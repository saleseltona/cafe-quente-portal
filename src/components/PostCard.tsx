import Link from 'next/link'
import type { Post } from '@/payload-types'
import { asCategory, postHref } from '@/lib/relations'
import { formatTime, lexicalToText, timeAgo } from '@/lib/format'
import { CategoryBadge } from './CategoryBadge'
import { Cover } from './Cover'
import { Byline } from './Byline'
import { SocialIcon } from './SocialIcons'
import { getCafezinhoProfile } from '@/lib/payload'

function Flags({ post }: { post: Post }) {
  if (!post.breaking && !post.exclusive && !post.kicker) return null
  return (
    <span className="mb-1.5 flex flex-wrap items-center gap-2">
      {post.breaking && (
        <span className="kicker inline-flex items-center gap-1.5 text-[var(--color-vermelho)]">
          <span className="live-dot inline-block h-2 w-2 rounded-full bg-[var(--color-vermelho)]" /> Urgente
        </span>
      )}
      {post.exclusive && <span className="kicker rounded bg-[var(--ink)] px-1.5 py-0.5 text-[var(--paper)]">Exclusivo</span>}
      {post.kicker && !(post.exclusive && /exclusivo/i.test(post.kicker)) && <span className="kicker text-[var(--color-ambar)]">{post.kicker}</span>}
    </span>
  )
}

/** Manchete principal da capa. */
export function LeadCard({ post }: { post: Post }) {
  return (
    <article className="group">
      <Link href={postHref(post)} className="block">
        <div className="pop overflow-hidden">
          <Cover post={post} size="hero" priority className="aspect-[16/10]" sizes="(min-width: 1024px) 60vw, 100vw" />
        </div>
      </Link>
      <div className="mt-4 flex items-center gap-3">
        <CategoryBadge category={asCategory(post.category)} />
      </div>
      <Link href={postHref(post)} className="mt-3 block">
        <Flags post={post} />
        <h2 className="headline-xl text-[2.1rem] sm:text-[2.7rem] lg:text-[3.15rem]">
          <span className="link-title">{post.title}</span>
        </h2>
      </Link>
      {post.subtitle && <p className="mt-3 max-w-[60ch] font-serif text-lg leading-snug text-[var(--ink-soft)]">{post.subtitle}</p>}
      <Byline post={post} className="mt-3" />
    </article>
  )
}

/** Card com imagem em cima. */
export function StackCard({ post, headingSize = 'md', showExcerpt = false }: { post: Post; headingSize?: 'sm' | 'md' | 'lg'; showExcerpt?: boolean }) {
  const size = { sm: 'text-[1.05rem]', md: 'text-[1.3rem]', lg: 'text-[1.7rem]' }[headingSize]
  return (
    <article className="group">
      <Link href={postHref(post)} className="block">
        <div className="overflow-hidden rounded-[12px] border-[2.5px] border-[var(--ink)]">
          <Cover post={post} size="card" compact className="aspect-[16/10] transition-transform duration-500 group-hover:scale-[1.03]" sizes="(min-width: 1024px) 30vw, 100vw" />
        </div>
      </Link>
      <div className="mt-3">
        <CategoryBadge category={asCategory(post.category)} />
      </div>
      <Link href={postHref(post)} className="mt-2 block">
        <Flags post={post} />
        <h3 className={`headline ${size}`}>
          <span className="link-title">{post.title}</span>
        </h3>
      </Link>
      {showExcerpt && (post.excerpt || post.subtitle) && <p className="mt-2 line-clamp-3 font-serif text-[0.98rem] leading-snug text-[var(--ink-soft)]">{post.excerpt || post.subtitle}</p>}
      <Byline post={post} className="mt-2" />
    </article>
  )
}

/** Item de lista com miniatura à direita. */
export function RowCard({ post, showThumb = true, showBadge = true }: { post: Post; showThumb?: boolean; showBadge?: boolean }) {
  return (
    <article className="group flex gap-4 py-4">
      <div className="min-w-0 flex-1">
        {showBadge && <CategoryBadge category={asCategory(post.category)} className="mb-2" />}
        <Link href={postHref(post)} className="block">
          <Flags post={post} />
          <h3 className="headline text-[1.08rem]">
            <span className="link-title">{post.title}</span>
          </h3>
        </Link>
        <p className="mt-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[var(--ink-soft)]">{timeAgo(post.publishedAt)}</p>
      </div>
      {showThumb && (
        <Link href={postHref(post)} className="shrink-0" tabIndex={-1} aria-hidden>
          <div className="overflow-hidden rounded-[10px] border-2 border-[var(--ink)]">
            <Cover post={post} size="thumb" compact className="h-[78px] w-[116px]" sizes="120px" />
          </div>
        </Link>
      )}
    </article>
  )
}

/** Linha do tempo de últimas notícias. */
export function TimelineItem({ post }: { post: Post }) {
  return (
    <li className="relative pb-5 pl-6 last:pb-0">
      <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--ink)] bg-[var(--color-ambar)]" />
      <time className="kicker text-[var(--ink-soft)]" dateTime={post.publishedAt ?? undefined}>{formatTime(post.publishedAt)}</time>
      <Link href={postHref(post)} className="mt-1 block">
        <h3 className="font-display text-[1.02rem] font-semibold leading-snug" style={{ fontFamily: 'var(--font-display)' }}>
          <span className="link-title">{post.title}</span>
        </h3>
      </Link>
    </li>
  )
}

/** Nota do Cafezinho no formato de post do X. */
export async function NoteCard({ post }: { post: Post }) {
  const profile = await getCafezinhoProfile()
  const full = lexicalToText(post.content).replace(/\s+/g, ' ').trim() || post.excerpt || post.subtitle || ''
  const text = full.length > 280 ? `${full.slice(0, 277).replace(/\s+\S*$/, '')}…` : full
  return (
    <article className="flex h-full flex-col rounded-[16px] border-2 border-[var(--ink)] bg-[var(--paper)] p-4 shadow-[3px_3px_0_0_var(--ink)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--ink)]">
      <header className="flex items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={profile.avatar || '/logo.webp'} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full border border-[var(--rule)] object-cover" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[0.95rem] font-extrabold">{profile.name}</p>
          <p className="truncate text-[0.85rem] text-[var(--ink-soft)]">
            @{profile.handle} · <time dateTime={post.publishedAt ?? undefined}>{timeAgo(post.publishedAt)}</time>
          </p>
        </div>
        <a href={profile.profileUrl} target="_blank" rel="noopener noreferrer" aria-label={`Perfil @${profile.handle} no X`} className="shrink-0 text-[var(--ink)] opacity-80 hover:opacity-100">
          <SocialIcon name="x" size={17} />
        </a>
      </header>
      <Link href={postHref(post)} className="mt-3 block flex-1 text-[1.02rem] leading-[1.45]">
        <p className="font-semibold">{post.title}</p>
        {text && <p className="mt-1.5 line-clamp-5 text-[var(--ink-soft)]">{text}</p>}
      </Link>
      <footer className="mt-4 flex items-center justify-between border-t border-[var(--rule)] pt-3 text-[0.78rem] font-semibold text-[var(--ink-soft)]">
        <Link href={postHref(post)} className="hover:text-[var(--ink)] hover:underline">Ler nota completa</Link>
        {profile.demo ? (
          <span className="rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-[0.68rem] uppercase tracking-[0.06em]">Texto de exemplo</span>
        ) : (
          <a href={profile.profileUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--ink)] hover:underline">Seguir no X</a>
        )}
      </footer>
    </article>
  )
}
