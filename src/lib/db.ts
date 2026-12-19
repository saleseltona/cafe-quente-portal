type PoolConfig = { connectionString: string; ssl?: { rejectUnauthorized: boolean }; max?: number }

/**
 * Conexão com o Postgres.
 * Aceita DATABASE_URL (manual) ou POSTGRES_URL (criada pela integração Supabase da Vercel).
 * Remove parâmetros que o driver `pg` interpreta mal (sslmode, supa) e liga SSL fora do localhost.
 */
export const dbPool = (): PoolConfig => {
  const raw = process.env.DATABASE_URL || process.env.POSTGRES_URL || ''
  if (!raw) return { connectionString: '' }
  try {
    const url = new URL(raw)
    url.searchParams.delete('sslmode')
    url.searchParams.delete('supa')
    const local = ['localhost', '127.0.0.1', 'postgres', 'db'].includes(url.hostname)
    return {
      connectionString: url.toString(),
      ...(local ? {} : { ssl: { rejectUnauthorized: false } }),
      max: process.env.VERCEL ? 3 : 10,
    }
  } catch {
    return { connectionString: raw }
  }
}
