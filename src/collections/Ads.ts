import type { CollectionConfig } from 'payload'
import { adminOnly, anyone } from '../access/roles'
import { revalidateAfterChange } from '../hooks/revalidate'

export const AD_POSITIONS = [
  { label: 'Topo (970×90)', value: 'topo' },
  { label: 'Home, entre blocos (970×250)', value: 'home-meio' },
  { label: 'Lateral (300×250)', value: 'lateral' },
  { label: 'Dentro da matéria (728×90)', value: 'materia' },
  { label: 'Rodapé (970×90)', value: 'rodape' },
] as const

export const Ads: CollectionConfig = {
  slug: 'ads',
  labels: { singular: 'Anúncio', plural: 'Anúncios' },
  admin: { useAsTitle: 'name', group: 'Comercial', defaultColumns: ['name', 'position', 'kind', 'active', 'clicks'] },
  access: {
    read: anyone,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: { afterChange: [revalidateAfterChange] },
  fields: [
    { name: 'name', type: 'text', label: 'Nome do anunciante / campanha', required: true },
    { name: 'position', type: 'select', label: 'Posição', required: true, options: [...AD_POSITIONS], index: true },
    {
      name: 'kind',
      type: 'select',
      label: 'Tipo',
      defaultValue: 'banner',
      options: [
        { label: 'Banner direto', value: 'banner' },
        { label: 'Google AdSense', value: 'adsense' },
      ],
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Imagem do banner', admin: { condition: (d) => d?.kind === 'banner' } },
    {
      name: 'link',
      type: 'text',
      label: 'Link de destino',
      admin: { condition: (d) => d?.kind === 'banner' },
      validate: (v: string | null | undefined) => !v || /^https?:\/\//.test(v) || 'O link deve começar com http:// ou https://',
    },
    { name: 'adsenseSlot', type: 'text', label: 'ID do bloco AdSense (data-ad-slot)', admin: { condition: (d) => d?.kind === 'adsense' } },
    { type: 'row', fields: [
      { name: 'startsAt', type: 'date', label: 'Início' },
      { name: 'endsAt', type: 'date', label: 'Fim' },
    ] },
    { name: 'active', type: 'checkbox', label: 'Ativo', defaultValue: true },
    { name: 'weight', type: 'number', label: 'Peso no rodízio', defaultValue: 1, min: 1, max: 10 },
    { name: 'clicks', type: 'number', label: 'Cliques', defaultValue: 0, admin: { readOnly: true } },
  ],
}
