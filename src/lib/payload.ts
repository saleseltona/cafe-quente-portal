import 'server-only'
import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { Category, Post } from '@/payload-types'

export const getClient = cache(async () => getPayload({ config }))

const publishedWhere = () => ({
  and: [{ _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }],
})

export const getSettings = cache(async () => (await getClient()).findGlobal({ slug: 'settings', depth: 0 }))

export const getCategories = cache(async (): Promise<Category[]> => {
  const res = await (await getClient()).find({ collection: 'categories', limit: 100, sort: 'order', depth: 0 })
  return res.docs
})

export const getCategoryBySlug = cache(async (slug: string) => {
  const res = await (await getClient()).find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  return res.docs[0] ?? null
})

type ListOpts = { limit?: number; page?: number; categoryId?: number | string; exclude?: (number | string)[]; placement?: string; sort?: string; sinceDays?: number; authorId?: number | string }

export const listPosts = async ({ limit = 10, page = 1, categoryId, exclude = [], placement, sort = '-publishedAt', sinceDays, authorId }: ListOpts = {}) => {
  const and: Record<string, unknown>[] = [publishedWhere()]
  if (categoryId) and.push({ category: { equals: categoryId } })
  if (exclude.length) and.push({ id: { not_in: exclude } })
  if (placement) and.push({ placement: { equals: placement } })
  if (authorId) and.push({ authors: { contains: authorId } })
  if (sinceDays) and.push({ publishedAt: { greater_than: new Date(Date.now() - sinceDays * 864e5).toISOString() } })
  return (await getClient()).find({ collection: 'posts', where: { and } as never, limit, page, sort, depth: 2 })
}

export const getPostBySlug = cache(async (slug: string, draft = false) => {
  const res = await (await getClient()).find({
    collection: 'posts',
    where: draft ? { slug: { equals: slug } } : ({ and: [{ slug: { equals: slug } }, publishedWhere()] } as never),
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
  })
  return (res.docs[0] as Post | undefined) ?? null
})

export const getAuthorBySlug = cache(async (slug: string) => {
  const res = await (await getClient()).find({ collection: 'authors', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return res.docs[0] ?? null
})

export const getActiveAds = cache(async () => {
  const now = new Date().toISOString()
  const res = await (await getClient()).find({
    collection: 'ads',
    where: {
      and: [
        { active: { equals: true } },
        { or: [{ startsAt: { exists: false } }, { startsAt: { less_than_equal: now } }] },
        { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than_equal: now } }] },
      ],
    },
    limit: 100,
    depth: 1,
  })
  return res.docs
})

/**
 * Busca em português, sem diferenciar acentos, com ranking por relevância.
 * Usa o full-text do PostgreSQL e cai para ILIKE se a extensão unaccent não existir.
 */
export const searchPosts = async (q: string, page = 1, perPage = 12) => {
  const payload = await getClient()
  const term = q.trim().slice(0, 120)
  if (!term) return { docs: [] as Post[], total: 0 }
  const pool = (payload.db as unknown as { pool: { query: (t: string, p: unknown[]) => Promise<{ rows: { id: number; total: string }[] }> } }).pool
  const offset = (page - 1) * perPage
  let ids: number[] = []
  let total = 0
  try {
    const doc = `setweight(to_tsvector('portuguese', unaccent(coalesce(title,''))), 'A') || setweight(to_tsvector('portuguese', unaccent(coalesce(subtitle,'') || ' ' || coalesce(excerpt,''))), 'B')`
    const res = await pool.query(
      `select id, count(*) over() as total from posts
       where _status = 'published' and published_at <= now()
         and (${doc} @@ websearch_to_tsquery('portuguese', unaccent($1)) or unaccent(title) ilike unaccent('%' || $1 || '%'))
       order by ts_rank(${doc}, websearch_to_tsquery('portuguese', unaccent($1))) desc, published_at desc
       limit $2 offset $3`,
      [term, perPage, offset],
    )
    ids = res.rows.map((r) => r.id)
    total = Number(res.rows[0]?.total ?? 0)
  } catch {
    const res = await payload.find({
      collection: 'posts',
      where: { and: [publishedWhere(), { or: [{ title: { like: term } }, { subtitle: { like: term } }] }] } as never,
      limit: perPage,
      page,
      depth: 2,
    })
    return { docs: res.docs, total: res.totalDocs }
  }
  if (!ids.length) return { docs: [] as Post[], total: 0 }
  const res = await payload.find({ collection: 'posts', where: { id: { in: ids } }, limit: ids.length, depth: 2 })
  const byId = new Map(res.docs.map((d) => [d.id, d]))
  return { docs: ids.map((id) => byId.get(id)).filter(Boolean) as Post[], total }
}

/** Perfil exibido nas notas do Cafezinho (nome, @ do X e foto). */
export const getCafezinhoProfile = cache(async () => {
  const s = await getSettings()
  const c = s.cafezinho ?? {}
  let avatar: string | null = null
  if (c.avatar) {
    const id = typeof c.avatar === 'object' ? c.avatar.id : c.avatar
    const media = await (await getClient()).findByID({ collection: 'media', id, depth: 0 }).catch(() => null)
    avatar = media?.sizes?.thumb?.url || media?.url || null
  }
  const handle = (c.handle || 'depcafeteira').replace(/^@/, '')
  return { name: c.name || 'Rogério Cafeteira', handle, avatar, profileUrl: `https://x.com/${handle}`, demo: Boolean(s.demoMode) }
})
