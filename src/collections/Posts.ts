import { APIError, type AccessResult, type CollectionConfig } from 'payload'
import { hasRole, isEditorial, roleOf } from '../access/roles'
import { slugField } from '../hooks/slugField'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

const EDITORIAL_STATUS = [
  { label: 'Rascunho', value: 'rascunho' },
  { label: 'Em revisão', value: 'revisao' },
  { label: 'Aprovada', value: 'aprovada' },
  { label: 'Devolvida', value: 'devolvida' },
]

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Notícia', plural: 'Notícias' },
  admin: {
    useAsTitle: 'title',
    group: 'Redação',
    defaultColumns: ['title', 'category', 'editorialStatus', '_status', 'publishedAt'],
    listSearchableFields: ['title', 'subtitle', 'slug'],
    preview: (doc) => {
      const cat = doc?.category as { slug?: string } | string | undefined
      const catSlug = typeof cat === 'object' && cat?.slug ? cat.slug : 'noticias'
      return `/preview?path=${encodeURIComponent(`/${catSlug}/${doc?.slug}`)}`
    },
  },
  versions: {
    drafts: { autosave: { interval: 2000 }, schedulePublish: true },
    maxPerDoc: 50,
  },
  defaultSort: '-publishedAt',
  access: {
    read: ({ req }): AccessResult => {
      if (!req.user) return { _status: { equals: 'published' } }
      if (hasRole(req.user, 'colaborador')) return { createdBy: { equals: req.user.id } }
      return true
    },
    create: ({ req }) => hasRole(req.user, 'admin', 'editor', 'jornalista', 'colaborador'),
    update: ({ req }) => {
      if (isEditorial(req.user)) return true
      if (hasRole(req.user, 'jornalista', 'colaborador')) return { createdBy: { equals: req.user!.id } }
      return false
    },
    delete: ({ req }) => isEditorial(req.user),
    readVersions: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeChange: [
      async ({ data, req, operation, originalDoc }) => {
        if (operation === 'create' && req.user && !data.createdBy) data.createdBy = req.user.id

        const publishing = data._status === 'published'
        if (publishing && req.user) {
          const role = roleOf(req.user)
          const sensitive = Boolean(data.sensitive ?? originalDoc?.sensitive)
          const fromAI = (data.origin ?? originalDoc?.origin) === 'ia'
          if (!isEditorial(req.user)) {
            if (role !== 'jornalista') {
              throw new APIError('Seu perfil não pode publicar. Envie a matéria para revisão.', 403)
            }
            const settings = await req.payload.findGlobal({ slug: 'settings', req, depth: 0 })
            if (!settings?.allowJournalistPublish) {
              throw new APIError('A publicação direta por jornalistas está desligada. Envie para revisão.', 403)
            }
            if (sensitive || fromAI) {
              throw new APIError(
                'Matérias sensíveis ou geradas a partir da automação precisam de aprovação do editor-chefe.',
                403,
              )
            }
          }
          if (!data.publishedAt) data.publishedAt = new Date().toISOString()
          if (data.editorialStatus !== 'aprovada') data.editorialStatus = 'aprovada'
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        // Trilha de aprovação: registra cada mudança de etapa editorial e cada publicação.
        const statusChanged = operation === 'create' || doc.editorialStatus !== previousDoc?.editorialStatus
        const published = doc._status === 'published' && previousDoc?._status !== 'published'
        if ((statusChanged || published) && req.user) {
          await req.payload.create({
            collection: 'approvals',
            overrideAccess: true,
            req,
            data: {
              post: doc.id,
              step: published ? 'publicada' : doc.editorialStatus,
              by: req.user.id,
              note: doc.reviewNote || undefined,
            },
          })
        }
        return doc
      },
      revalidateAfterChange,
    ],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Conteúdo',
          fields: [
            { name: 'kicker', type: 'text', label: 'Chapéu', admin: { description: 'Palavra curta acima do título. Ex.: EXCLUSIVO, ELEIÇÕES 2026.' } },
            { name: 'title', type: 'text', label: 'Título', required: true, maxLength: 160 },
            { name: 'subtitle', type: 'textarea', label: 'Linha fina', maxLength: 280 },
            { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Imagem de capa' },
            {
              type: 'row',
              fields: [
                {
                  name: 'imageUrl',
                  type: 'text',
                  label: 'Ou imagem por link',
                  admin: { width: '65%', description: 'Usada quando não há imagem enviada. Link https de banco de imagens com licença livre (ex.: Unsplash).' },
                  validate: (v: string | null | undefined) => !v || /^https:\/\/\S+$/.test(v) || 'Use um link https.',
                },
                { name: 'imageCredit', type: 'text', label: 'Crédito da imagem por link', admin: { width: '35%' } },
              ],
            },
            {
              name: 'videoUrl',
              type: 'text',
              label: 'Vídeo do YouTube (opcional)',
              admin: { description: 'Para podcast e vídeos. Cole o link do YouTube.' },
              validate: (v: string | null | undefined) =>
                !v || /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(v) || 'Use um link https do YouTube.',
            },
            { name: 'content', type: 'richText', label: 'Texto' },
            { name: 'excerpt', type: 'textarea', label: 'Resumo para cards e redes', maxLength: 300 },
          ],
        },
        {
          label: 'Edição',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'placement',
                  type: 'select',
                  label: 'Posição na home',
                  defaultValue: 'normal',
                  options: [
                    { label: 'Normal', value: 'normal' },
                    { label: 'Destaque', value: 'destaque' },
                    { label: 'Manchete', value: 'manchete' },
                  ],
                },
                { name: 'breaking', type: 'checkbox', label: 'Urgente', defaultValue: false },
                { name: 'exclusive', type: 'checkbox', label: 'Exclusivo', defaultValue: false },
              ],
            },
            {
              name: 'sensitive',
              type: 'checkbox',
              label: 'Conteúdo sensível',
              defaultValue: false,
              admin: {
                description:
                  'Polícia, acusações, investigações, processos, menores ou informação não confirmada. Só editor-chefe ou administrador publica.',
              },
            },
            { name: 'reviewNote', type: 'textarea', label: 'Nota para a revisão', admin: { description: 'Fica registrada no histórico de aprovações.' } },
            {
              name: 'origin',
              type: 'select',
              label: 'Origem',
              defaultValue: 'manual',
              options: [
                { label: 'Redação', value: 'manual' },
                { label: 'Automação (IA)', value: 'ia' },
              ],
              access: { update: ({ req }) => isEditorial(req.user) },
            },
            { name: 'sourceUrl', type: 'text', label: 'Fonte original (link)' },
            { name: 'collectedItem', type: 'relationship', relationTo: 'collected-items', label: 'Item coletado de origem' },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'metaTitle', type: 'text', label: 'Título para Google', maxLength: 70 },
            { name: 'metaDescription', type: 'textarea', label: 'Descrição para Google', maxLength: 160 },
          ],
        },
      ],
    },
    slugField('title', 'posts'),
    {
      name: 'editorialStatus',
      type: 'select',
      label: 'Etapa editorial',
      defaultValue: 'rascunho',
      options: EDITORIAL_STATUS,
      admin: { position: 'sidebar' },
      access: {
        update: ({ req, data }) =>
          isEditorial(req.user) || ['rascunho', 'revisao'].includes(String(data?.editorialStatus ?? 'rascunho')),
      },
    },
    { name: 'category', type: 'relationship', relationTo: 'categories', label: 'Editoria', required: true, index: true, admin: { position: 'sidebar' } },
    { name: 'authors', type: 'relationship', relationTo: 'authors', hasMany: true, label: 'Autores', admin: { position: 'sidebar' } },
    { name: 'municipality', type: 'relationship', relationTo: 'municipalities', label: 'Município', admin: { position: 'sidebar' } },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true, label: 'Tags', admin: { position: 'sidebar' } },
    { name: 'publishedAt', type: 'date', label: 'Data de publicação', index: true, admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } } },
    { name: 'views', type: 'number', label: 'Visualizações', defaultValue: 0, index: true, admin: { position: 'sidebar', readOnly: true } },
    { name: 'createdBy', type: 'relationship', relationTo: 'users', label: 'Criada por', admin: { position: 'sidebar', readOnly: true } },
  ],
}
