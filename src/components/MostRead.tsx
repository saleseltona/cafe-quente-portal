import Link from 'next/link'
import { listPosts } from '@/lib/payload'
import { postHref } from '@/lib/relations'

export async function MostRead({ title = 'Mais lidas', limit = 5 }: { title?: string; limit?: number }) {
  const { docs } = await listPosts({ limit, sort: '-views', sinceDays: 30 })
  if (!docs.length) return null
  return (
    <section className="pop p-5" aria-labelledby="mais-lidas">
      <h2 id="mais-lidas" className="headline-xl mb-3 text-2xl uppercase">
        <span className="mark">{title}</span>
      </h2>
      <ol className="divide-y-2 divide-dashed divide-[var(--rule)]">
        {docs.map((p, i) => (
          <li key={p.id} className="flex gap-4 py-3">
            <span className="headline-xl w-8 shrink-0 text-[2.3rem] leading-none text-[var(--color-ambar)] [-webkit-text-stroke:1.5px_var(--color-cafe)]">{i + 1}</span>
            <Link href={postHref(p)} className="headline text-[1.02rem]">
              <span className="link-title">{p.title}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
