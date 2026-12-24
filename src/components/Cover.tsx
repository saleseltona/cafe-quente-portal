import Image from 'next/image'
import type { Post } from '@/payload-types'
import { asCategory } from '@/lib/relations'
import { postImage } from '@/lib/images'
import { CoverArt } from './CoverArt'

type Size = 'thumb' | 'card' | 'hero'

export function Cover({ post, size = 'card', className = '', priority = false, compact = false, sizes }: { post: Post; size?: Size; className?: string; priority?: boolean; compact?: boolean; sizes?: string }) {
  const img = postImage(post, size)
  return (
    <div className={`relative overflow-hidden bg-[var(--paper-2)] ${className}`}>
      {img ? (
        <Image src={img.src} alt={img.alt} fill priority={priority} unoptimized={img.external} sizes={sizes ?? '(min-width: 1024px) 50vw, 100vw'} className="object-cover" />
      ) : (
        <CoverArt category={asCategory(post.category)} seed={Number(post.id) || 1} compact={compact} />
      )}
    </div>
  )
}
