/**
 * Fotos de demonstração (Unsplash, licença livre). Usadas só nas notícias fictícias da demo,
 * pelo campo "imagem por link". Escolhidas por palavra-chave do título e, sem ela, pela editoria.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}`

const byCategory: Record<string, string[]> = {
  'sao-luis': ['1550574364-0f0c891d6353', '1758546682689-cc49e15703d4', '1664826336866-0d711e2e87ad'],
  maranhao: ['1650623598032-4fddce25b34f', '1766488735864-44c313801587', '1562106039-446bad227c14'],
  politica: ['1625426078245-6911839409dd', '1542744173-8e7e53415bb0', '1568992687947-868a62a9f521', '1475721027785-f74eccf877e2'],
  policia: ['1606022831434-91293aebf25a', '1608095476825-d4e0f916372f', '1718592168437-8382e5b97736'],
  acidentes: ['1713623311317-d3c43a4be4cf', '1597328290883-50c5787b7c7e', '1673187139211-1e7ec3dd60ec'],
  saude: ['1519494026892-80bbd2d6fd0d', '1758691461990-03b49d969495', '1611694449252-02453c27856a'],
  educacao: ['1580582932707-520aed937b7b', '1509062522246-3755977927d7', '1577896851231-70ef18881754'],
  economia: ['1590497008432-598f04441de8', '1602377569011-e31152bc3a69', '1606185540834-d6e7483ee1a4'],
  cidades: ['1758546682689-cc49e15703d4', '1550574364-0f0c891d6353', '1664826336866-0d711e2e87ad'],
  esportes: ['1522778119026-d647f0596c20', '1762013315117-1c8005ad2b41', '1579952363873-27f3bade9f55'],
  cultura: ['1459749411175-04bf5292ceea', '1470229722913-7c0e2dbbafd3', '1563841930606-67e2bce48b78'],
  entretenimento: ['1470229722913-7c0e2dbbafd3', '1459749411175-04bf5292ceea', '1563841930606-67e2bce48b78'],
  imperatriz: ['1562106039-446bad227c14', '1664826336866-0d711e2e87ad', '1550574364-0f0c891d6353'],
  brasil: ['1625426078245-6911839409dd', '1662692735672-544412d65934', '1625426078251-6db100b2e532'],
  mundo: ['1770723965117-cffbc9e307a2', '1524661135-423995f22d0b'],
  podcast: ['1511671782779-c97d3d27a1d4', '1475721027785-f74eccf877e2'],
  analise: ['1568992687947-868a62a9f521', '1542744173-8e7e53415bb0'],
  acervo: ['1550574364-0f0c891d6353', '1758546682689-cc49e15703d4'],
  colunas: ['1475721027785-f74eccf877e2', '1568992687947-868a62a9f521'],
}

const byKeyword: [RegExp, string][] = [
  [/vacina/i, '1611694449252-02453c27856a'],
  [/hospital|upa|leito/i, '1519494026892-80bbd2d6fd0d'],
  [/porto|itaqui|carga|exporta/i, '1590497008432-598f04441de8'],
  [/lençóis|lencois|dunas|turis/i, '1650623598032-4fddce25b34f'],
  [/colisão|batida|br-\d|capot|acidente/i, '1713623311317-d3c43a4be4cf'],
  [/apreende|armas|drogas|prisão|preso|operação/i, '1606022831434-91293aebf25a'],
  [/enem|escola|alunos|universidade|ufma|uema/i, '1580582932707-520aed937b7b'],
  [/sampaio|moto club|futebol|campeonato|estádio|castelão/i, '1762013315117-1c8005ad2b41'],
  [/são joão|bumba|boi|reggae|show|festival/i, '1563841930606-67e2bce48b78'],
  [/centro histórico|pedestres|azulejo|casarão/i, '1758546682689-cc49e15703d4'],
  [/assembleia|câmara|vereador|deputad|orçamento|comissão|tribunal de contas/i, '1625426078245-6911839409dd'],
]

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

/** Escolhe a foto de uma matéria de demonstração. Cafezinho fica sem foto (formato de post). */
export function demoImageFor(title: string, categorySlug: string | undefined): { imageUrl: string; imageCredit: string } | null {
  if (!categorySlug || categorySlug === 'cafezinho') return null
  const kw = byKeyword.find(([re]) => re.test(title))
  const pool = byCategory[categorySlug] ?? byCategory['sao-luis']
  const id = kw && categorySlug !== 'colunas' ? kw[1] : pool[hash(title) % pool.length]
  return { imageUrl: u(id), imageCredit: 'Unsplash (imagem ilustrativa)' }
}
