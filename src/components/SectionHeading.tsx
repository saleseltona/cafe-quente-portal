import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function SectionHeading({ title, href, accent, children }: { title: string; href?: string; accent?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b-[3px] border-[var(--ink)] pb-2">
      <h2 className="headline-xl flex items-center gap-3 text-[1.9rem] uppercase sm:text-[2.3rem]">
        {accent && <span className="inline-block h-4 w-4 rotate-45 border-2 border-[var(--ink)]" style={{ background: accent }} />}
        {title}
        {children}
      </h2>
      {href && (
        <Link href={href} className="kicker mb-1.5 inline-flex shrink-0 items-center gap-1 hover:text-[var(--color-ambar)]">
          Ver tudo <ArrowRight size={14} strokeWidth={3} />
        </Link>
      )}
    </div>
  )
}
