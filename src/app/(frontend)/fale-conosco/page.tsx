import { StaticPage } from '@/components/StaticPage'
import { getSettings } from '@/lib/payload'
export const metadata = { title: 'Fale conosco' }
export default async function Page() {
  const s = await getSettings()
  const wa = s.social?.whatsapp?.replace(/\D/g, '')
  return (
    <StaticPage title="Fale conosco" kicker="Contato">
      <p>Sugestões de pauta, denúncias, correções e pedidos de direito de resposta são recebidos pela redação todos os dias.</p>
      {wa && <p><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">Fale pelo WhatsApp da redação</a>. O sigilo da fonte é garantido.</p>}
      <p>Para anunciar, veja a página <a href="/anuncie">Anuncie</a>.</p>
    </StaticPage>
  )
}
