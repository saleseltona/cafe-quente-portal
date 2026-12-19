import type { CollectionConfig } from 'payload'
import { editorial, newsroom } from '../access/roles'

export const Sources: CollectionConfig = {
  slug: 'sources',
  labels: { singular: 'Fonte', plural: 'Fontes monitoradas' },
  admin: { useAsTitle: 'name', group: 'Automação', defaultColumns: ['name', 'kind', 'active', 'lastRunAt', 'lastStatus'] },
  access: { read: newsroom, create: editorial, update: editorial, delete: editorial },
  fields: [
    { name: 'name', type: 'text', label: 'Nome', required: true },
    {
      name: 'kind',
      type: 'select',
      label: 'Tipo',
      defaultValue: 'rss',
      options: [
        { label: 'RSS / Atom', value: 'rss' },
        { label: 'API pública', value: 'api' },
        { label: 'Site institucional', value: 'site' },
      ],
    },
    {
      name: 'url',
      type: 'text',
      label: 'Endereço',
      required: true,
      unique: true,
      validate: (v: string | null | undefined) => !v || /^https:\/\//.test(v) || 'Use um endereço https.',
    },
    { name: 'defaultCategory', type: 'relationship', relationTo: 'categories', label: 'Editoria padrão' },
    { name: 'intervalMinutes', type: 'number', label: 'Intervalo (minutos)', defaultValue: 30, min: 15 },
    {
      name: 'trust',
      type: 'select',
      label: 'Confiabilidade',
      defaultValue: 'alta',
      options: [
        { label: 'Oficial (governo, órgãos, tribunais)', value: 'oficial' },
        { label: 'Alta', value: 'alta' },
        { label: 'Média, exige checagem', value: 'media' },
      ],
    },
    { name: 'usageNotes', type: 'textarea', label: 'Termos de uso e observações', admin: { description: 'Registre se a fonte autoriza reprodução e como deve ser citada.' } },
    { name: 'active', type: 'checkbox', label: 'Ativa', defaultValue: true },
    { name: 'lastRunAt', type: 'date', label: 'Última coleta', admin: { readOnly: true } },
    { name: 'lastStatus', type: 'text', label: 'Último resultado', admin: { readOnly: true } },
  ],
}
