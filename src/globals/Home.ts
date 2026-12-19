import type { GlobalConfig } from 'payload'
import { anyone, editorial } from '../access/roles'
import { revalidateGlobal } from '../hooks/revalidate'

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Capa (home)',
  admin: { group: 'Redação', description: 'Deixe em branco para a capa se montar sozinha pelas matérias marcadas como Manchete e Destaque.' },
  access: { read: anyone, update: editorial },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'lead', type: 'relationship', relationTo: 'posts', label: 'Manchete fixa' },
    { name: 'highlights', type: 'relationship', relationTo: 'posts', hasMany: true, maxRows: 4, label: 'Destaques fixos' },
    { name: 'tickerText', type: 'text', label: 'Texto extra na faixa de últimas (opcional)' },
  ],
}
