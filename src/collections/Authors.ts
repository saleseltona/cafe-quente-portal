import type { CollectionConfig } from 'payload'
import { anyone, editorial } from '../access/roles'
import { slugField } from '../hooks/slugField'
import { revalidateAfterChange } from '../hooks/revalidate'

export const Authors: CollectionConfig = {
  slug: 'authors',
  labels: { singular: 'Jornalista', plural: 'Jornalistas' },
  admin: { useAsTitle: 'name', group: 'Redação', defaultColumns: ['name', 'jobTitle'] },
  access: { read: anyone, create: editorial, update: editorial, delete: editorial },
  hooks: { afterChange: [revalidateAfterChange] },
  fields: [
    { name: 'name', type: 'text', label: 'Nome', required: true },
    slugField('name', 'authors'),
    { name: 'jobTitle', type: 'text', label: 'Cargo', defaultValue: 'Repórter' },
    { name: 'bio', type: 'textarea', label: 'Minibiografia' },
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Foto' },
    { name: 'isColumnist', type: 'checkbox', label: 'É colunista', defaultValue: false },
    {
      name: 'social',
      type: 'group',
      label: 'Redes',
      fields: [
        { name: 'instagram', type: 'text' },
        { name: 'x', type: 'text', label: 'X / Twitter' },
        { name: 'email', type: 'email', label: 'E-mail público' },
      ],
    },
  ],
}
