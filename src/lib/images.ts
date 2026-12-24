import type { Post } from '@/payload-types'
import { asMedia } from './relations'

type Size = 'thumb' | 'card' | 'hero'
const widths: Record<Size, number> = { thumb: 320, card: 900, hero: 1600 }

/** Ajusta o tamanho em links do Unsplash (o próprio Unsplash redimensiona). */
const sized = (url: string, size: Size) => {
  try {
    const u = new URL(url)
    if (u.hostname !== 'images.unsplash.com') return url
    u.searchParams.set('auto', 'format')
    u.searchParams.set('fit', 'crop')
    u.searchParams.set('w', String(widths[size]))
    u.searchParams.set('q', '75')
    return u.toString()
  } catch {
    return url
  }
}

/** Imagem da matéria: a enviada pelo painel ou, sem ela, a imagem por link. */
export function postImage(post: Post, size: Size = 'card'): { src: string; alt: string; credit?: string | null; external: boolean } | null {
  const media = asMedia(post.heroImage)
  const uploaded = media?.sizes?.[size]?.url || media?.url
  if (uploaded) return { src: uploaded, alt: media?.alt ?? '', credit: media?.credit, external: false }
  if (post.imageUrl) return { src: sized(post.imageUrl, size), alt: post.title, credit: post.imageCredit, external: true }
  return null
}
