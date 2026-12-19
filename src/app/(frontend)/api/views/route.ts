import { NextResponse } from 'next/server'
import { getClient } from '@/lib/payload'

// Limite simples por IP em memória (por instância), para conter abusos.
const hits = new Map<string, { n: number; t: number }>()
const LIMIT = 60
const WINDOW = 60_000

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  const now = Date.now()
  const h = hits.get(ip)
  if (h && now - h.t < WINDOW) {
    if (++h.n > LIMIT) return NextResponse.json({ ok: false }, { status: 429 })
  } else hits.set(ip, { n: 1, t: now })
  if (hits.size > 5000) hits.clear()

  let id: number
  try {
    id = Number((await req.json())?.id)
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ ok: false }, { status: 400 })
  const payload = await getClient()
  const pool = (payload.db as unknown as { pool: { query: (t: string, p: unknown[]) => Promise<unknown> } }).pool
  await pool.query(`update posts set views = coalesce(views, 0) + 1 where id = $1 and _status = 'published'`, [id]).catch(() => null)
  return NextResponse.json({ ok: true })
}
