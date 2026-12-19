// Falha cedo, com mensagem clara, quando o build roda sem banco configurado.
const env = process.env
const found = ['DATABASE_URL', 'POSTGRES_URL', ...Object.keys(env).filter((k) => k.endsWith('_POSTGRES_URL'))].find((k) => env[k])
if (!found) {
  console.error('\n============================================================')
  console.error('  BANCO NÃO CONFIGURADO')
  console.error('  Nenhuma variável DATABASE_URL ou POSTGRES_URL foi encontrada.')
  console.error('  Na Vercel: Storage > Supabase > Connect neste projeto,')
  console.error('  marque Production e Preview, e faça Redeploy.')
  console.error('============================================================\n')
  process.exit(1)
}
console.log(`[check-db] usando a variável ${found}`)
