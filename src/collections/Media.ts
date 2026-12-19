import type { CollectionConfig } from 'payload'
import { anyone, hasRole } from '../access/roles'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagem', plural: 'Imagens' },
  admin: { group: 'Redação', defaultColumns: ['filename', 'alt', 'credit'] },
  access: {
    read: anyone,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => hasRole(req.user, 'admin', 'editor'),
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumb', width: 320, height: 200, position: 'centre' },
      { name: 'card', width: 720, height: 450, position: 'centre' },
      { name: 'hero', width: 1440, height: 810, position: 'centre' },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
    formatOptions: { format: 'webp', options: { quality: 82 } },
  },
  fields: [
    { name: 'alt', type: 'text', label: 'Texto alternativo', required: true },
    { name: 'credit', type: 'text', label: 'Crédito' },
    { name: 'caption', type: 'text', label: 'Legenda' },
  ],
}
