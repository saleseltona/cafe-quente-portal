import type { CollectionConfig } from 'payload'
import { editorial } from '../access/roles'

export const AutomationLogs: CollectionConfig = {
  slug: 'automation-logs',
  labels: { singular: 'Log de automação', plural: 'Logs de automação' },
  admin: { useAsTitle: 'message', group: 'Automação', defaultColumns: ['service', 'level', 'message', 'createdAt'] },
  access: { read: editorial, create: editorial, update: () => false, delete: ({ req }) => (req.user as { role?: string } | null)?.role === 'admin' },
  defaultSort: '-createdAt',
  fields: [
    { name: 'service', type: 'select', label: 'Serviço', index: true, options: [
      { label: 'Coleta', value: 'coleta' },
      { label: 'IA', value: 'ia' },
      { label: 'Distribuição', value: 'distribuicao' },
    ] },
    { name: 'level', type: 'select', label: 'Nível', defaultValue: 'info', options: [
      { label: 'Info', value: 'info' },
      { label: 'Aviso', value: 'aviso' },
      { label: 'Erro', value: 'erro' },
    ] },
    { name: 'message', type: 'text', label: 'Mensagem', required: true },
    { name: 'data', type: 'json', label: 'Dados' },
    { name: 'durationMs', type: 'number', label: 'Duração (ms)' },
  ],
}
