const TZ = 'America/Fortaleza' // fuso do Maranhão (UTC-3)

export const formatDate = (iso?: string | null, withTime = true) => {
  if (!iso) return ''
  const d = new Date(iso)
  const date = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: TZ })
  if (!withTime) return date
  const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: TZ })
  return `${date} às ${time.replace(':', 'h')}`
}

export const formatTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: TZ }).replace(':', 'h') : ''

export const longToday = () =>
  new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ })

export const timeAgo = (iso?: string | null) => {
  if (!iso) return ''
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return 'agora'
  if (diff < 3600) return `há ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `há ${Math.floor(diff / 3600)} h`
  if (diff < 86400 * 7) {
    const d = Math.floor(diff / 86400)
    return `há ${d} ${d === 1 ? 'dia' : 'dias'}`
  }
  return formatDate(iso, false)
}

/** Extrai o texto puro de um estado Lexical. */
export const lexicalToText = (node: unknown): string => {
  if (!node || typeof node !== 'object') return ''
  const n = node as { text?: string; children?: unknown[]; root?: unknown }
  if (n.root) return lexicalToText(n.root)
  if (typeof n.text === 'string') return n.text
  return (n.children ?? []).map(lexicalToText).join(' ')
}

export const readingMinutes = (content: unknown) => {
  const words = lexicalToText(content).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
