import type { MetadataRoute } from 'next'
import { getCategories, listPosts } from '@/lib/payload'
import { absoluteUrl } from '@/lib/site'
import { postHref } from '@/lib/relations'

export const revalidate = 600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cats, posts] = await Promise.all([getCategories(), listPosts({ limit: 1000 })])
  return [
    { url: absoluteUrl('/'), changeFrequency: 'always', priority: 1 },
    ...cats.map((c) => ({ url: absoluteUrl(`/${c.slug}`), changeFrequency: 'hourly' as const, priority: 0.7 })),
    ...posts.docs.map((p) => ({ url: absoluteUrl(postHref(p)), lastModified: p.updatedAt, priority: 0.6 })),
  ]
}
