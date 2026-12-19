import { StaticPage } from '@/components/StaticPage'
export const metadata = { title: 'Política de privacidade' }
export default function Page() {
  return (
    <StaticPage title="Política de privacidade" kicker="LGPD">
      <p>Este texto é um modelo para a demonstração e deve ser revisado pelo jurídico do Café Quente antes da publicação definitiva.</p>
      <h2>Dados que coletamos</h2>
      <p>O portal não exige cadastro de leitores. Medimos audiência de forma agregada e sem cookies de rastreamento próprios. Para contar visualizações, o navegador guarda localmente apenas o horário da última leitura de cada matéria.</p>
      <h2>Publicidade</h2>
      <p>Quando ativado, o Google AdSense pode usar cookies para exibir anúncios. O leitor pode gerenciar essas preferências nas configurações do Google.</p>
      <h2>Contato com a redação</h2>
      <p>Mensagens enviadas pelo WhatsApp são usadas apenas para apuração jornalística, e o sigilo da fonte é preservado.</p>
      <h2>Seus direitos</h2>
      <p>Pela LGPD, você pode pedir acesso, correção ou exclusão dos seus dados pela página Fale conosco.</p>
    </StaticPage>
  )
}
