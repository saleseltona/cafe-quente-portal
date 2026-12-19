import Link from 'next/link'

export function Pagination({ page, totalPages, base }: { page: number; totalPages: number; base: string }) {
  if (totalPages <= 1) return null
  const href = (p: number) => `${base}${base.includes('?') ? '&' : '?'}pagina=${p}`
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
  return (
    <nav aria-label="Paginação" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link href={href(page - 1)} className="rounded-full border-2 border-[var(--ink)] px-4 py-2 text-sm font-extrabold hover:bg-[var(--color-ambar)] hover:text-[var(--color-cafe)]">← Anterior</Link>}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - pages[i - 1] > 1 && <span aria-hidden>…</span>}
          <Link href={href(p)} aria-current={p === page ? 'page' : undefined} className={`grid h-10 w-10 place-items-center rounded-full border-2 border-[var(--ink)] text-sm font-extrabold ${p === page ? 'bg-[var(--ink)] text-[var(--paper)]' : 'hover:bg-[var(--color-ambar)] hover:text-[var(--color-cafe)]'}`}>
            {p}
          </Link>
        </span>
      ))}
      {page < totalPages && <Link href={href(page + 1)} className="rounded-full border-2 border-[var(--ink)] px-4 py-2 text-sm font-extrabold hover:bg-[var(--color-ambar)] hover:text-[var(--color-cafe)]">Próxima →</Link>}
    </nav>
  )
}
