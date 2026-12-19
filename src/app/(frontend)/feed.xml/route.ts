import { listPosts } from '@/lib/payload'
import { absoluteUrl } from '@/lib/site'
import { asCategory, postHref } from '@/lib/relations'

export const revalidate = 300

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export async function GET() {
  const { docs } = await listPosts({ limit: 40 })
  const items = docs
    .map(
      (p) => `<item><title>${esc(p.title)}</title><link>${absoluteUrl(postHref(p))}</link><guid isPermaLink="true">${absoluteUrl(postHref(p))}</guid><pubDate>${new Date(p.publishedAt ?? p.createdAt).toUTCString()}</pubDate><category>${esc(asCategory(p.category)?.name ?? '')}</category><description>${esc(p.excerpt || p.subtitle || '')}</description></item>`,
    )
    .join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Café Quente</title><link>${absoluteUrl('/')}</link><description>Notícias de São Luís e do Maranhão</description><language>pt-BR</language>${items}</channel></rss>`
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } })
}
