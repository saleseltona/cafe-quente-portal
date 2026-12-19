import Image from 'next/image'
import type { Post } from '@/payload-types'
import { asCategory, asMedia } from '@/lib/relations'
import { CoverArt } from './CoverArt'

type Size = 'thumb' | 'card' | 'hero'

export function Cover({ post, size = 'card', className = '', priority = false, compact = false, sizes }: { post: Post; size?: Size; className?: string; priority?: boolean; compact?: boolean; sizes?: string }) {
  const media = asMedia(post.heroImage)
  const src = media?.sizes?.[size]?.url || media?.url
  return (
    <div className={`relative overflow-hidden bg-[var(--paper-2)] ${className}`}>
      {src ? (
        <Image src={src} alt={media?.alt ?? ''} fill priority={priority} sizes={sizes ?? '(min-width: 1024px) 50vw, 100vw'} className="object-cover" />
      ) : (
        <CoverArt category={asCategory(post.category)} seed={Number(post.id) || 1} compact={compact} />
      )}
    </div>
  )
}
