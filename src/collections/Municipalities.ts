import type { CollectionConfig } from 'payload'
import { anyone, editorial } from '../access/roles'
import { slugField } from '../hooks/slugField'

export const Municipalities: CollectionConfig = {
  slug: 'municipalities',
  labels: { singular: 'Município', plural: 'Municípios' },
  admin: { useAsTitle: 'name', group: 'Redação', defaultColumns: ['name', 'region', 'ibge'] },
  access: { read: anyone, create: editorial, update: editorial, delete: editorial },
  fields: [
    { name: 'name', type: 'text', label: 'Nome', required: true },
    slugField('name', 'municipalities'),
    { name: 'ibge', type: 'text', label: 'Código IBGE', unique: true },
    { name: 'region', type: 'text', label: 'Região' },
  ],
}
