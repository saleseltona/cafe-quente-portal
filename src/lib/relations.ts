import type { Author, Category, Media, Post, Tag, Municipality } from '@/payload-types'

export const asCategory = (c: Post['category'] | undefined | null): Category | null => (c && typeof c === 'object' ? c : null)
export const asMedia = (m: unknown): Media | null => (m && typeof m === 'object' && 'url' in (m as object) ? (m as Media) : null)
export const asAuthors = (a: Post['authors']): Author[] => (a ?? []).filter((x): x is Author => typeof x === 'object' && x !== null)
export const asTags = (t: Post['tags']): Tag[] => (t ?? []).filter((x): x is Tag => typeof x === 'object' && x !== null)
export const asMunicipality = (m: Post['municipality']): Municipality | null => (m && typeof m === 'object' ? m : null)

export const postHref = (p: Pick<Post, 'slug' | 'category'>) => `/${asCategory(p.category)?.slug ?? 'noticias'}/${p.slug}`
