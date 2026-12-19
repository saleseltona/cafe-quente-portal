import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getClient } from '@/lib/payload'

/** Pré-visualização de rascunhos: só para usuários logados no painel. */
export async function GET(req: Request) {
  const path = new URL(req.url).searchParams.get('path') || '/'
  if (!path.startsWith('/') || path.startsWith('//')) return new Response('Caminho inválido', { status: 400 })
  const payload = await getClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('Faça login no painel para pré-visualizar.', { status: 401 })
  ;(await draftMode()).enable()
  redirect(path)
}
