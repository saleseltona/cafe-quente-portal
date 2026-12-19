import type { Access, FieldAccess, PayloadRequest } from 'payload'

/** Perfis de acesso da redação. A ordem não implica hierarquia. */
export const ROLES = [
  { label: 'Administrador', value: 'admin' },
  { label: 'Editor-chefe', value: 'editor' },
  { label: 'Jornalista', value: 'jornalista' },
  { label: 'Social media', value: 'social' },
  { label: 'Colaborador', value: 'colaborador' },
] as const

export type Role = (typeof ROLES)[number]['value']

type MaybeUser = PayloadRequest['user']

export const roleOf = (user: MaybeUser): Role | null =>
  user && 'role' in user ? ((user.role as Role) ?? null) : null

export const hasRole = (user: MaybeUser, ...roles: Role[]) => {
  const role = roleOf(user)
  return role !== null && roles.includes(role)
}

export const isEditorial = (user: MaybeUser) => hasRole(user, 'admin', 'editor')

/* ---- Regras reutilizáveis ---- */
export const anyone: Access = () => true
export const loggedIn: Access = ({ req }) => Boolean(req.user)
export const adminOnly: Access = ({ req }) => hasRole(req.user, 'admin')
export const editorial: Access = ({ req }) => isEditorial(req.user)
export const newsroom: Access = ({ req }) => hasRole(req.user, 'admin', 'editor', 'jornalista')
export const socialTeam: Access = ({ req }) => hasRole(req.user, 'admin', 'editor', 'social')

export const adminFieldOnly: FieldAccess = ({ req }) => hasRole(req.user, 'admin')
export const editorialField: FieldAccess = ({ req }) => isEditorial(req.user)

/** Leitura pública só do que está publicado; a equipe vê tudo que pode editar. */
export const publishedOrStaff: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}
