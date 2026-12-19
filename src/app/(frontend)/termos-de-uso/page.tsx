import { StaticPage } from '@/components/StaticPage'
export const metadata = { title: 'Termos de uso' }
export default function Page() {
  return (
    <StaticPage title="Termos de uso" kicker="Institucional">
      <p>Este texto é um modelo para a demonstração e deve ser revisado pelo jurídico antes da publicação definitiva.</p>
      <p>O conteúdo do Café Quente é protegido por direitos autorais. A reprodução de matérias é permitida apenas com citação da fonte e link para o texto original.</p>
      <p>Pedidos de correção ou de direito de resposta são analisados pela redação e respondidos o mais rápido possível.</p>
    </StaticPage>
  )
}
