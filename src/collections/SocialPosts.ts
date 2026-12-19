import type { CollectionConfig } from 'payload'
import { socialTeam, hasRole } from '../access/roles'

export const SocialPosts: CollectionConfig = {
  slug: 'social-posts',
  labels: { singular: 'Post social', plural: 'Distribuição social' },
  admin: { useAsTitle: 'text', group: 'Distribuição', defaultColumns: ['platform', 'post', 'status', 'scheduledFor'] },
  access: {
    read: ({ req }) => hasRole(req.user, 'admin', 'editor', 'social', 'jornalista'),
    create: socialTeam,
    update: socialTeam,
    delete: socialTeam,
  },
  fields: [
    {
      name: 'platform',
      type: 'select',
      label: 'Plataforma',
      required: true,
      options: [
        { label: 'WhatsApp', value: 'whatsapp' },
        { label: 'Telegram', value: 'telegram' },
        { label: 'Facebook', value: 'facebook' },
        { label: 'Instagram', value: 'instagram' },
      ],
    },
    { name: 'post', type: 'relationship', relationTo: 'posts', label: 'Notícia', required: true },
    { name: 'text', type: 'textarea', label: 'Texto da chamada', required: true, maxLength: 2200 },
    {
      name: 'status',
      type: 'select',
      label: 'Situação',
      defaultValue: 'rascunho',
      options: [
        { label: 'Rascunho', value: 'rascunho' },
        { label: 'Aprovado, aguardando envio', value: 'aprovado' },
        { label: 'Enviado', value: 'enviado' },
        { label: 'Erro', value: 'erro' },
      ],
    },
    { name: 'scheduledFor', type: 'date', label: 'Enviar em', admin: { date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'sentAt', type: 'date', label: 'Enviado em', admin: { readOnly: true } },
    { name: 'externalId', type: 'text', label: 'ID na plataforma', admin: { readOnly: true } },
    { name: 'error', type: 'textarea', label: 'Erro', admin: { readOnly: true } },
  ],
}
