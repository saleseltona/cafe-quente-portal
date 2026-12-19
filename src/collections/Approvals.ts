import type { CollectionConfig } from 'payload'
import { hasRole } from '../access/roles'

/** Histórico de aprovações. Só é gravado pelo sistema; ninguém edita nem apaga. */
export const Approvals: CollectionConfig = {
  slug: 'approvals',
  labels: { singular: 'Aprovação', plural: 'Histórico de aprovações' },
  admin: { group: 'Redação', defaultColumns: ['post', 'step', 'by', 'createdAt'], useAsTitle: 'step' },
  access: {
    read: ({ req }) => hasRole(req.user, 'admin', 'editor', 'jornalista'),
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'post', type: 'relationship', relationTo: 'posts', label: 'Notícia', index: true },
    {
      name: 'step',
      type: 'select',
      label: 'Etapa',
      options: [
        { label: 'Rascunho', value: 'rascunho' },
        { label: 'Enviada para revisão', value: 'revisao' },
        { label: 'Aprovada', value: 'aprovada' },
        { label: 'Devolvida', value: 'devolvida' },
        { label: 'Publicada', value: 'publicada' },
      ],
    },
    { name: 'by', type: 'relationship', relationTo: 'users', label: 'Por' },
    { name: 'note', type: 'textarea', label: 'Observação' },
  ],
}
