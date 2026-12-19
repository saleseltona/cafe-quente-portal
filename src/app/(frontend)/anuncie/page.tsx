import { StaticPage } from '@/components/StaticPage'
export const metadata = { title: 'Anuncie' }
export default function Page() {
  return (
    <StaticPage title="Anuncie no Café Quente" kicker="Comercial">
      <p>Fale com quem acompanha a política e o cotidiano do Maranhão. Os formatos disponíveis no portal são:</p>
      <ul>
        <li>Topo do site, 970×90, em todas as páginas.</li>
        <li>Destaque na home entre blocos, 970×250.</li>
        <li>Lateral das matérias, 300×250.</li>
        <li>Dentro do texto das matérias, 728×90.</li>
        <li>Conteúdo patrocinado, identificado como tal, e posts nas redes.</li>
      </ul>
      <p>Os relatórios mostram cliques por campanha. Entre em contato pela página <a href="/fale-conosco">Fale conosco</a>.</p>
    </StaticPage>
  )
}
