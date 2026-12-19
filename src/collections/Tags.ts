import type { CollectionConfig } from 'payload'
import { anyone, editorial, newsroom } from '../access/roles'
import { slugField } from '../hooks/slugField'

export const Tags: CollectionConfig = {
  slug: 'tags',
  labels: { singular: 'Tag', plural: 'Tags' },
  admin: { useAsTitle: 'name', group: 'Redação' },
  access: { read: anyone, create: newsroom, update: editorial, delete: editorial },
  fields: [{ name: 'name', type: 'text', label: 'Nome', required: true }, slugField('name', 'tags')],
}
