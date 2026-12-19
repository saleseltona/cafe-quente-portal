import Link from 'next/link'
import type { Post } from '@/payload-types'
import { asAuthors } from '@/lib/relations'
import { timeAgo } from '@/lib/format'

export function Byline({ post, className = '' }: { post: Post; className?: string }) {
  const authors = asAuthors(post.authors)
  return (
    <p className={`text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--ink-soft)] ${className}`}>
      {authors.length > 0 && (
        <>
          Por{' '}
          {authors.map((a, i) => (
            <span key={a.id}>
              {i > 0 && ' e '}
              <Link href={`/autor/${a.slug}`} className="text-[var(--ink)] hover:underline">{a.name}</Link>
            </span>
          ))}
          <span aria-hidden> · </span>
        </>
      )}
      <time dateTime={post.publishedAt ?? undefined}>{timeAgo(post.publishedAt)}</time>
    </p>
  )
}
