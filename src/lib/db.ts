type PoolConfig = { connectionString: string; ssl?: { rejectUnauthorized: boolean }; max?: number }

/**
 * Conexão com o Postgres.
 * Aceita DATABASE_URL (manual) ou POSTGRES_URL (criada pela integração Supabase da Vercel).
 * Remove parâmetros que o driver `pg` interpreta mal (sslmode, supa) e liga SSL fora do localhost.
 */
/** DATABASE_URL, POSTGRES_URL ou qualquer <PREFIXO>_POSTGRES_URL criada pela integração da Vercel. */
export const databaseUrl = (): string => {
  const env = process.env
  if (env.DATABASE_URL) return env.DATABASE_URL
  if (env.POSTGRES_URL) return env.POSTGRES_URL
  const key = Object.keys(env).find((k) => k.endsWith('_POSTGRES_URL') && env[k])
  return key ? (env[key] as string) : ''
}

export const dbPool = (): PoolConfig => {
  const raw = databaseUrl()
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
