import Link from 'next/link'
import type { Category } from '@/payload-types'
import { colorFor } from './categoryMeta'

export function CategoryBadge({ category, link = true, className = '' }: { category: Category | null; link?: boolean; className?: string }) {
  if (!category) return null
  const c = colorFor(category.color)
  const style = { ['--badge-bg' as string]: c.bg, ['--badge-fg' as string]: c.fg }
  if (!link) return <span className={`badge ${className}`} style={style}>{category.name}</span>
  return (
    <Link href={`/${category.slug}`} className={`badge ${className}`} style={style}>
      {category.name}
    </Link>
  )
}
