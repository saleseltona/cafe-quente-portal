import { getSettings } from '@/lib/payload'

export async function DemoBanner() {
  const s = await getSettings()
  if (!s.demoMode) return null
  return (
    <div className="bg-[var(--color-vermelho)] text-center text-[0.72rem] font-bold text-white">
      <p className="wrap py-1.5">Versão de demonstração. As notícias, nomes e números exibidos são fictícios.</p>
    </div>
  )
}
