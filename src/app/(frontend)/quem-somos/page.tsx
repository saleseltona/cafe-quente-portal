import { StaticPage } from '@/components/StaticPage'
export const metadata = { title: 'Quem somos' }
export default function Page() {
  return (
    <StaticPage title="Quem somos" kicker="Café Quente">
      <p>O Café Quente nasceu da ideia de que notícia deve ser consumida como um bom café: quente, forte e sem enrolação. Cobrimos São Luís e o Maranhão com foco em política, bastidores do poder e no que mexe com o dia a dia de quem vive aqui.</p>
      <p>A redação é comandada por Rogério Cafeteira e conta com repórteres, colunistas e colaboradores em todo o estado.</p>
      <blockquote>Notícia apurada, checada e servida na hora certa.</blockquote>
      <p>Tem uma pauta ou uma denúncia? Fale com a redação pelo WhatsApp, no botão “Envie sua pauta”.</p>
    </StaticPage>
  )
}
