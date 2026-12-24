/**
 * Popula o banco com o conteúdo de demonstração.
 * Uso: pnpm seed            (apaga o conteúdo de demonstração e recria)
 * Variáveis: SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_DEMO_PASSWORD
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { authors, categories, collectedItems, municipalities, posts, sources } from './data'
import { toLexical } from './lexical'
import { demoImageFor } from './images'

const ctx = { disableRevalidate: true }

const run = async () => {
  const payload = await getPayload({ config })
  const log = (m: string) => payload.logger.info(`[seed] ${m}`)

  if (process.argv.includes('--if-empty')) {
    const { totalDocs } = await payload.count({ collection: 'posts', overrideAccess: true })
    if (totalDocs > 0) {
      log(`banco já tem ${totalDocs} notícias, demonstração mantida`)
      const settings = await payload.findGlobal({ slug: 'settings', depth: 0 })
      if (settings.demoMode) {
        const res = await payload.find({ collection: 'posts', where: { and: [{ heroImage: { exists: false } }, { imageUrl: { exists: false } }] }, limit: 500, depth: 1, overrideAccess: true })
        let n = 0
        for (const doc of res.docs) {
          const cat = typeof doc.category === 'object' ? doc.category?.slug : undefined
          const img = demoImageFor(doc.title, cat ?? undefined)
          if (!img) continue
          await payload.update({ collection: 'posts', id: doc.id, data: img, overrideAccess: true, context: ctx })
          n++
        }
        if (n) log(`${n} notícias de demonstração receberam foto`)
      }
      process.exit(0)
    }
  }

  for (const c of ['approvals', 'social-posts', 'collected-items', 'posts', 'sources', 'automation-logs', 'tags', 'authors', 'categories', 'municipalities'] as const) {
    await payload.delete({ collection: c, where: { id: { exists: true } }, overrideAccess: true, context: ctx })
  }
  log('conteúdo anterior removido')

  const catIds: Record<string, number> = {}
  for (const c of categories) {
    const doc = await payload.create({
      collection: 'categories',
      context: ctx,
      data: { name: c.name, slug: c.slug, kind: ('kind' in c ? c.kind : 'editoria') as 'editoria', layout: ('layout' in c ? c.layout : 'grade') as 'grade', color: c.color as 'ambar', order: c.order, description: c.description, showInMenu: true, showOnHome: 'showOnHome' in c ? c.showOnHome : false },
    })
    catIds[c.slug] = doc.id
  }
  const cityIds: Record<string, number> = {}
  for (const m of municipalities) cityIds[m.name] = (await payload.create({ collection: 'municipalities', context: ctx, data: m })).id
  const authorIds: number[] = []
  for (const a of authors) authorIds.push((await payload.create({ collection: 'authors', context: ctx, data: a })).id)
  log('editorias, municípios e jornalistas criados')

  const tagIds: Record<string, number> = {}
  const tagId = async (name: string) => (tagIds[name] ??= (await payload.create({ collection: 'tags', context: ctx, data: { name } })).id)

  const now = Date.now()
  const created: Record<string, number> = {}
  for (const p of posts) {
    const tags = await Promise.all((p.tags ?? []).map(tagId))
    const doc = await payload.create({
      collection: 'posts',
      context: ctx,
      overrideAccess: true,
      data: {
        title: p.title,
        subtitle: p.subtitle,
        kicker: p.kicker,
        excerpt: p.subtitle ?? p.body[0].slice(0, 240),
        content: toLexical(p.body) as never,
        category: catIds[p.cat],
        ...demoImageFor(p.title, p.cat),
        authors: [authorIds[p.author ?? 0]],
        municipality: p.city ? cityIds[p.city] : undefined,
        tags,
        placement: p.placement ?? 'normal',
        breaking: p.breaking ?? false,
        exclusive: p.exclusive ?? false,
        sensitive: p.sensitive ?? false,
        videoUrl: p.video,
        views: p.views ?? 0,
        editorialStatus: 'aprovada',
        publishedAt: new Date(now - p.hoursAgo * 3600e3).toISOString(),
        _status: 'published',
      },
    })
    created[p.title] = doc.id
  }
  log(`${posts.length} notícias publicadas`)

  // Exemplos do fluxo editorial: um rascunho em revisão e uma pauta vinda da automação.
  await payload.create({
    collection: 'posts',
    context: ctx,
    overrideAccess: true,
    draft: true,
    data: {
      title: 'Vereadores pedem auditoria no contrato de iluminação pública',
      subtitle: 'Rascunho de exemplo aguardando revisão do editor-chefe.',
      content: toLexical(['Texto em revisão. Este rascunho aparece no painel para mostrar o fluxo de aprovação.']) as never,
      category: catIds['politica'],
      authors: [authorIds[1]],
      editorialStatus: 'revisao',
      sensitive: true,
      reviewNote: 'Confirmar o valor do contrato com a Secretaria antes de publicar.',
      _status: 'draft',
    },
  })

  const srcIds: Record<string, number> = {}
  for (const s of sources) {
    srcIds[s.name] = (
      await payload.create({ collection: 'sources', context: ctx, data: { name: s.name, kind: s.kind as 'rss', url: s.url, trust: s.trust as 'oficial', defaultCategory: catIds[s.cat], usageNotes: s.usageNotes, active: false } })
    ).id
  }
  let firstItem: number | undefined
  for (const it of collectedItems) {
    const doc = await payload.create({
      collection: 'collected-items',
      context: ctx,
      data: {
        originalTitle: it.originalTitle,
        url: it.url,
        status: it.status as 'novo',
        relevance: it.relevance,
        sensitive: it.sensitive,
        suggestedCategory: catIds[it.cat],
        municipality: cityIds[it.city],
        topic: it.topic,
        summary: it.summary,
        suggestedTitles: it.titles.map((title) => ({ title })),
        toConfirm: it.toConfirm.map((item) => ({ item })),
        entities: it.entities.map((e) => ({ name: e.name, kind: e.kind as 'pessoa' })),
        aiModel: 'exemplo (IA ainda não conectada)',
        duplicateOf: it.status === 'duplicado' ? firstItem : undefined,
        publishedAtSource: new Date(now - 3 * 3600e3).toISOString(),
      },
    })
    firstItem ??= doc.id
  }
  await payload.create({ collection: 'automation-logs', context: ctx, data: { service: 'coleta', level: 'info', message: 'Exemplo: 4 itens coletados, 1 duplicata descartada', durationMs: 1840 } })
  log('fontes, fila da automação e logs de exemplo criados')

  const lead = created[posts[0].title]
  await payload.create({ collection: 'social-posts', context: ctx, overrideAccess: true, data: { platform: 'telegram', post: lead, status: 'rascunho', text: '☕ EXCLUSIVO: Câmara de São Luís prepara reforma que pode cortar 300 cargos comissionados. Leia no Café Quente.' } })
  await payload.create({ collection: 'social-posts', context: ctx, overrideAccess: true, data: { platform: 'instagram', post: lead, status: 'rascunho', text: 'A Câmara de São Luís prepara uma reforma administrativa que pode cortar 300 cargos. Link na bio. #SãoLuís #Política #CaféQuente' } })

  await payload.updateGlobal({ slug: 'settings', context: ctx, data: { siteName: 'Café Quente', tagline: 'com Rogério Cafeteira', demoMode: true, allowJournalistPublish: false } })
  await payload.updateGlobal({ slug: 'home', context: ctx, data: { lead: null, highlights: [], tickerText: 'Envie sua pauta pelo WhatsApp da redação' } })

  // Usuários de demonstração, um por perfil.
  const demoPass = process.env.SEED_DEMO_PASSWORD || 'CafeDemo#2026'
  const users = [
    { email: process.env.SEED_ADMIN_EMAIL || 'admin@cafequente.demo', password: process.env.SEED_ADMIN_PASSWORD || demoPass, name: 'Administrador', role: 'admin' },
    { email: 'editor@cafequente.demo', password: demoPass, name: 'Editor-chefe (demo)', role: 'editor' },
    { email: 'jornalista@cafequente.demo', password: demoPass, name: 'Ana Beatriz Lima', role: 'jornalista', author: authorIds[1] },
    { email: 'social@cafequente.demo', password: demoPass, name: 'Social media (demo)', role: 'social' },
    { email: 'colaborador@cafequente.demo', password: demoPass, name: 'Colaborador (demo)', role: 'colaborador' },
  ] as const
  for (const u of users) {
    const existing = await payload.find({ collection: 'users', where: { email: { equals: u.email } }, limit: 1, overrideAccess: true })
    if (existing.docs[0]) await payload.update({ collection: 'users', id: existing.docs[0].id, overrideAccess: true, data: { ...u } })
    else await payload.create({ collection: 'users', overrideAccess: true, data: { ...u } })
  }
  log('usuários de demonstração prontos')
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
