import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/** Renova o cache das páginas públicas quando o conteúdo muda. */
const run = async (context: Record<string, unknown>) => {
  if (context?.disableRevalidate) return
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch {
    // Fora do Next (scripts de seed), não há cache para renovar.
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, context }) => {
  await run(context)
  return doc
}
export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, context }) => {
  await run(context)
  return doc
}
export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc, context }) => {
  await run(context)
  return doc
}
