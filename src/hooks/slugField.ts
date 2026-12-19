import type { Field, FieldHook } from 'payload'
import { slugify } from '../lib/slug'

/**
 * Campo de slug gerado a partir de outro campo (normalmente o título).
 * Garante unicidade acrescentando um sufixo numérico quando necessário.
 */
export const slugField = (from = 'title', collection?: string): Field => {
  const hook: FieldHook = async ({ value, data, req, originalDoc }) => {
    let base = typeof value === 'string' && value.trim() ? slugify(value) : ''
    if (!base && data?.[from]) base = slugify(String(data[from]))
    if (!base) return value
    if (!collection) return base
    let candidate = base
    for (let i = 2; i < 50; i++) {
      const found = await req.payload.find({
        collection: collection as 'posts',
        where: { slug: { equals: candidate } },
        limit: 1,
        depth: 0,
        draft: true,
        overrideAccess: true,
        req,
      })
      const clash = found.docs.find((d) => d.id !== originalDoc?.id)
      if (!clash) return candidate
      candidate = `${base}-${i}`
    }
    return `${base}-${Date.now()}`
  }
  return {
    name: 'slug',
    type: 'text',
    index: true,
    unique: true,
    label: 'Endereço (slug)',
    admin: {
      position: 'sidebar',
      description: 'Gerado a partir do título. Só letras minúsculas, números e hífen.',
    },
    hooks: { beforeValidate: [hook] },
  }
}
