type Node = Record<string, unknown>
const text = (t: string, format = 0): Node => ({ type: 'text', text: t, detail: 0, format, mode: 'normal', style: '', version: 1 })
const base = { direction: 'ltr', format: '', indent: 0, version: 1 }

export const p = (t: string): Node => ({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: [text(t)] })
export const h2 = (t: string): Node => ({ ...base, type: 'heading', tag: 'h2', children: [text(t)] })
export const quote = (t: string): Node => ({ ...base, type: 'quote', children: [text(t)] })

/** Converte blocos simples em estado do editor Lexical. "## " vira subtítulo e "> " vira citação. */
export const toLexical = (blocks: string[]) => ({
  root: {
    ...base,
    type: 'root',
    children: blocks.map((b) => (b.startsWith('## ') ? h2(b.slice(3)) : b.startsWith('> ') ? quote(b.slice(2)) : p(b))),
  },
})
