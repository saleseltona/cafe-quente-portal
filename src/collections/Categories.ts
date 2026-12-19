import type { CollectionConfig } from 'payload'
import { anyone, editorial } from '../access/roles'
import { slugField } from '../hooks/slugField'
import { revalidateAfterChange } from '../hooks/revalidate'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Editoria', plural: 'Editorias e seções' },
  admin: { useAsTitle: 'name', group: 'Redação', defaultColumns: ['name', 'kind', 'order', 'showInMenu'] },
  access: { read: anyone, create: editorial, update: editorial, delete: editorial },
  defaultSort: 'order',
  hooks: { afterChange: [revalidateAfterChange] },
  fields: [
    { name: 'name', type: 'text', label: 'Nome', required: true },
    slugField('name', 'categories'),
    {
      name: 'kind',
      type: 'select',
      label: 'Tipo',
      defaultValue: 'editoria',
      options: [
        { label: 'Editoria', value: 'editoria' },
        { label: 'Seção especial', value: 'secao' },
      ],
    },
    {
      name: 'layout',
      type: 'select',
      label: 'Formato da página',
      defaultValue: 'grade',
      options: [
        { label: 'Grade de matérias', value: 'grade' },
        { label: 'Notas curtas (Cafezinho)', value: 'notas' },
        { label: 'Colunas', value: 'colunas' },
        { label: 'Podcast e vídeo', value: 'podcast' },
      ],
    },
    { name: 'description', type: 'textarea', label: 'Descrição' },
    {
      name: 'color',
      type: 'select',
      label: 'Cor do selo',
      defaultValue: 'ambar',
      options: [
        { label: 'Âmbar', value: 'ambar' },
        { label: 'Vermelho', value: 'vermelho' },
        { label: 'Azul', value: 'azul' },
        { label: 'Verde', value: 'verde' },
        { label: 'Rosa', value: 'rosa' },
        { label: 'Marrom', value: 'marrom' },
      ],
    },
    { name: 'order', type: 'number', label: 'Ordem no menu', defaultValue: 50 },
    { name: 'showInMenu', type: 'checkbox', label: 'Mostrar no menu principal', defaultValue: true },
    { name: 'showOnHome', type: 'checkbox', label: 'Bloco próprio na home', defaultValue: false },
  ],
}
