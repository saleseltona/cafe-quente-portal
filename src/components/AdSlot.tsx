import Image from 'next/image'
import type { Ad } from '@/payload-types'
import { getActiveAds, getSettings } from '@/lib/payload'
import { asMedia } from '@/lib/relations'
import { AdSense } from './AdSense'

const SIZES: Record<string, { w: number; h: number; cls: string }> = {
  topo: { w: 970, h: 90, cls: 'aspect-[970/90] max-w-[970px]' },
  'home-meio': { w: 970, h: 250, cls: 'aspect-[970/250] max-w-[970px]' },
  lateral: { w: 300, h: 250, cls: 'aspect-[300/250] max-w-[300px]' },
  materia: { w: 728, h: 90, cls: 'aspect-[728/90] max-w-[728px]' },
  rodape: { w: 970, h: 90, cls: 'aspect-[970/90] max-w-[970px]' },
}

/** Escolhe um anúncio ativo da posição, respeitando o peso do rodízio. */
const pick = (ads: Ad[], seed: number) => {
  const total = ads.reduce((s, a) => s + (a.weight ?? 1), 0)
  let n = seed % Math.max(1, total)
  for (const a of ads) {
    n -= a.weight ?? 1
    if (n < 0) return a
  }
  return ads[0]
}

export async function AdSlot({ position, className = '' }: { position: keyof typeof SIZES; className?: string }) {
  const [ads, settings] = await Promise.all([getActiveAds(), getSettings()])
  const candidates = ads.filter((a) => a.position === position)
  const size = SIZES[position]
  const ad = candidates.length ? pick(candidates, Math.floor(Date.now() / 60000)) : null
  const label = <span className="kicker mb-1 block text-center text-[0.58rem] text-[var(--ink-soft)]">Publicidade</span>

  if (ad?.kind === 'adsense' && settings.adsense?.client && ad.adsenseSlot) {
    return (
      <div className={`mx-auto w-full ${className}`} style={{ maxWidth: size.w }}>
        {label}
        <AdSense client={settings.adsense.client} slot={ad.adsenseSlot} />
      </div>
    )
  }
  const media = asMedia(ad?.image)
  if (ad?.kind === 'banner' && media?.url) {
    return (
      <div className={`mx-auto w-full ${className}`} style={{ maxWidth: size.w }}>
        {label}
        <a href={`/anuncio/${ad.id}`} target="_blank" rel="sponsored noopener" className={`relative block w-full overflow-hidden rounded-lg border-2 border-[var(--ink)] ${size.cls}`}>
          <Image src={media.url} alt={media.alt || ad.name} fill sizes={`${size.w}px`} className="object-cover" />
        </a>
      </div>
    )
  }
  // Espaço livre: chamada para anunciantes (mantém o layout estável).
  return (
    <div className={`mx-auto w-full ${className}`} style={{ maxWidth: size.w }}>
      {label}
      <a href="/anuncie" className={`halftone flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-[var(--ink)] text-center ${size.cls}`}>
        <span className="headline text-base sm:text-lg">Anuncie no Café Quente</span>
        <span className="kicker mt-1 text-[0.6rem] text-[var(--ink-soft)]">Espaço {size.w}×{size.h} disponível</span>
      </a>
    </div>
  )
}
