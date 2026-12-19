import Link from 'next/link'
import type { Post } from '@/payload-types'
import { postHref } from '@/lib/relations'
import { formatTime } from '@/lib/format'

export function Ticker({ posts, extra }: { posts: Post[]; extra?: string | null }) {
  if (!posts.length) return null
  const items = [...posts, ...posts]
  return (
    <div className="ticker relative flex h-11 items-stretch overflow-hidden border-b-[3px] border-[var(--ink)] bg-[var(--color-ambar)] text-[var(--color-cafe)]">
      <div className="relative z-10 flex shrink-0 items-center gap-2 bg-[var(--color-cafe)] px-4 text-[var(--color-creme)] [clip-path:polygon(0_0,100%_0,calc(100%-14px)_100%,0_100%)] sm:pr-7">
        <span className="live-dot inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-vermelho)]" />
        <span className="kicker text-[0.72rem]">Últimas</span>
      </div>
      <div className="flex min-w-0 flex-1 items-center overflow-hidden">
        <ul className="ticker-track flex w-max items-center gap-10 pl-6 text-[0.86rem] font-bold">
          {extra && <li className="whitespace-nowrap">★ {extra}</li>}
          {items.map((p, i) => (
            <li key={`${p.id}-${i}`} className="flex items-center gap-2 whitespace-nowrap" aria-hidden={i >= posts.length}>
              <span className="rounded bg-[var(--color-cafe)] px-1.5 py-0.5 text-[0.68rem] text-[var(--color-creme)]">{formatTime(p.publishedAt)}</span>
              <Link href={postHref(p)} tabIndex={i >= posts.length ? -1 : 0} className="hover:underline">{p.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
