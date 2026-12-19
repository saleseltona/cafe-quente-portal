import { ImageResponse } from 'next/og'

/** Imagem de compartilhamento gerada para matérias sem foto. */
export async function GET(req: Request) {
  const title = (new URL(req.url).searchParams.get('title') || 'Café Quente').slice(0, 140)
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#faf5e9', padding: 64, border: '16px solid #3b2112' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ background: '#e89219', border: '5px solid #3b2112', borderRadius: 999, padding: '10px 26px', fontSize: 30, fontWeight: 900, color: '#3b2112' }}>CAFÉ QUENTE</div>
          <div style={{ fontSize: 26, color: '#6f5544' }}>com Rogério Cafeteira</div>
        </div>
        <div style={{ fontSize: title.length > 80 ? 58 : 72, fontWeight: 800, color: '#3b2112', lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
        <div style={{ display: 'flex', height: 18, background: '#e89219', border: '4px solid #3b2112' }} />
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
