import { NextResponse } from 'next/server'
import { getClient } from '@/lib/payload'

/** Registra o clique e redireciona para o anunciante. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id <= 0) return NextResponse.redirect(new URL('/', _req.url))
  const payload = await getClient()
  const ad = await payload.findByID({ collection: 'ads', id, depth: 0 }).catch(() => null)
  if (!ad?.link || !/^https?:\/\//.test(ad.link)) return NextResponse.redirect(new URL('/', _req.url))
  const pool = (payload.db as unknown as { pool: { query: (t: string, p: unknown[]) => Promise<unknown> } }).pool
  await pool.query('update ads set clicks = coalesce(clicks, 0) + 1 where id = $1', [id]).catch(() => null)
  return NextResponse.redirect(ad.link, 302)
}
