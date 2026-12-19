import type { CollectionConfig } from 'payload'
import { ROLES, adminFieldOnly, hasRole } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuário', plural: 'Usuários' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'active'],
    group: 'Administração',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    // Chave de API para os serviços de automação (coleta, IA, distribuição).
    useAPIKey: true,
  },
  access: {
    admin: ({ req }) => Boolean(req.user && (req.user as { active?: boolean }).active !== false),
    read: ({ req }) => {
      if (hasRole(req.user, 'admin', 'editor')) return true
      if (req.user) return { id: { equals: req.user.id } }
      return false
    },
    create: ({ req }) => hasRole(req.user, 'admin'),
    update: ({ req }) => {
      if (hasRole(req.user, 'admin')) return true
      if (req.user) return { id: { equals: req.user.id } }
      return false
    },
    delete: ({ req }) => hasRole(req.user, 'admin'),
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // O primeiro usuário criado no sistema é sempre administrador.
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (totalDocs === 0) data.role = 'admin'
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nome', required: true },
    {
      name: 'role',
      type: 'select',
      label: 'Perfil',
      required: true,
      defaultValue: 'colaborador',
      options: ROLES.map((r) => ({ label: r.label, value: r.value })),
      saveToJWT: true,
      access: { update: adminFieldOnly, create: adminFieldOnly },
      admin: { position: 'sidebar' },
    },
    {
      name: 'active',
      type: 'checkbox',
      label: 'Ativo',
      defaultValue: true,
      saveToJWT: true,
      access: { update: adminFieldOnly, create: adminFieldOnly },
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
      label: 'Perfil de autor',
      admin: { description: 'Assinatura usada nas matérias deste usuário.' },
    },
  ],
}
