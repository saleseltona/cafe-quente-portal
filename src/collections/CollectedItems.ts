import type { CollectionConfig } from 'payload'
import { editorial, newsroom } from '../access/roles'

export const CollectedItems: CollectionConfig = {
  slug: 'collected-items',
  labels: { singular: 'Notícia recebida', plural: 'Notícias recebidas (automação)' },
  admin: {
    useAsTitle: 'originalTitle',
    group: 'Automação',
    defaultColumns: ['originalTitle', 'status', 'relevance', 'suggestedCategory', 'sensitive', 'createdAt'],
    description: 'Fila de itens que a automação encontrou. Nada aqui é publicado sem revisão.',
  },
  access: { read: newsroom, create: editorial, update: newsroom, delete: editorial },
  defaultSort: '-createdAt',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          label: 'Situação',
          defaultValue: 'novo',
          index: true,
          options: [
            { label: 'Novo', value: 'novo' },
            { label: 'Analisado pela IA', value: 'analisado' },
            { label: 'Virou pauta', value: 'pauta' },
            { label: 'Descartado', value: 'descartado' },
            { label: 'Duplicado', value: 'duplicado' },
          ],
        },
        { name: 'relevance', type: 'number', label: 'Relevância (0 a 100)', min: 0, max: 100 },
        { name: 'sensitive', type: 'checkbox', label: 'Sensível' },
      ],
    },
    { name: 'originalTitle', type: 'text', label: 'Título original', required: true },
    { name: 'url', type: 'text', label: 'Link original', required: true, unique: true },
    { name: 'source', type: 'relationship', relationTo: 'sources', label: 'Fonte' },
    { name: 'publishedAtSource', type: 'date', label: 'Publicado na fonte em' },
    { name: 'contentHash', type: 'text', label: 'Hash do conteúdo', index: true, admin: { readOnly: true } },
    { name: 'duplicateOf', type: 'relationship', relationTo: 'collected-items', label: 'Duplicata de' },
    {
      type: 'collapsible',
      label: 'Análise da IA',
      fields: [
        { name: 'topic', type: 'text', label: 'Assunto' },
        { name: 'suggestedCategory', type: 'relationship', relationTo: 'categories', label: 'Editoria sugerida' },
        { name: 'municipality', type: 'relationship', relationTo: 'municipalities', label: 'Município' },
        { name: 'entities', type: 'array', label: 'Pessoas e instituições', fields: [
          { name: 'name', type: 'text', label: 'Nome' },
          { name: 'kind', type: 'select', label: 'Tipo', options: [
            { label: 'Pessoa', value: 'pessoa' },
            { label: 'Instituição', value: 'instituicao' },
            { label: 'Local', value: 'local' },
          ] },
        ] },
        { name: 'summary', type: 'textarea', label: 'Resumo' },
        { name: 'suggestedTitles', type: 'array', label: 'Títulos sugeridos', fields: [{ name: 'title', type: 'text', label: 'Título' }] },
        { name: 'toConfirm', type: 'array', label: 'Informações a confirmar', fields: [{ name: 'item', type: 'text', label: 'Item' }] },
        { name: 'draftText', type: 'textarea', label: 'Sugestão de texto' },
        { name: 'aiModel', type: 'text', label: 'Modelo usado', admin: { readOnly: true } },
      ],
    },
    { name: 'post', type: 'relationship', relationTo: 'posts', label: 'Matéria criada' },
  ],
}
