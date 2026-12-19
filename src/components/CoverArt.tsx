import type { Category } from '@/payload-types'
import { colorFor, iconFor } from './categoryMeta'

/**
 * Capa ilustrada automática, usada quando a matéria não tem foto.
 * Estilo pop: fundo de cor da editoria, retícula, explosão e ícone com contorno.
 */
export function CoverArt({ category, seed = 1, className = '', compact = false }: { category: Category | null; seed?: number; className?: string; compact?: boolean }) {
  const base = colorFor(category?.color)
  // Três variações por editoria, para que capas vizinhas não fiquem iguais.
  const variant = seed % 3
  const c = variant === 1 ? { bg: '#faf5e9', fg: '#3b2112' } : variant === 2 ? { bg: '#3b2112', fg: '#faf5e9' } : base
  const burstFill = variant === 0 ? '#faf5e9' : base.bg
  const Icon = iconFor(category?.slug)
  const id = `ht-${category?.slug ?? 'x'}-${seed}`
  const rot = (seed * 37) % 30 - 15
  const burstX = 60 + ((seed * 53) % 90)
  const burstY = 40 + ((seed * 29) % 60)
  const points = Array.from({ length: 28 }, (_, i) => {
    const r = i % 2 === 0 ? 150 : 108
    const a = (Math.PI * 2 * i) / 28
    return `${burstX + 160 + r * Math.cos(a)},${burstY + 120 + r * Math.sin(a)}`
  }).join(' ')
  return (
    <svg viewBox="0 0 640 400" className={`block h-full w-full ${className}`} role="img" aria-label={`Ilustração da editoria ${category?.name ?? ''}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform={`rotate(${20 + rot})`}>
          <circle cx="7" cy="7" r="2.6" fill={c.fg} opacity="0.18" />
        </pattern>
      </defs>
      <rect width="640" height="400" fill={c.bg} />
      <rect width="640" height="400" fill={`url(#${id})`} />
      <polygon points={points} fill={burstFill} opacity="0.95" stroke={variant === 2 ? "#faf5e9" : "#3b2112"} strokeWidth="5" strokeLinejoin="round" />
      <g transform={`translate(${burstX + 160 - 75} ${burstY + 120 - 75}) rotate(${rot / 2} 75 75)`}>
        <Icon x={8} y={8} width={150} height={150} stroke="#3b2112" strokeWidth={1.6} color="#3b2112" opacity={0.95} />
        <Icon x={0} y={0} width={150} height={150} stroke="#3b2112" strokeWidth={1.6} color="#3b2112" fill={variant === 0 ? base.bg : "#faf5e9"} />
      </g>
      {!compact && (
        <g>
          <rect x="24" y="326" width={Math.max(150, (category?.name?.length ?? 6) * 19 + 40)} height="50" rx="25" fill="#faf5e9" stroke="#3b2112" strokeWidth="4" />
          <text x="46" y="360" fontFamily="var(--font-archivo), Arial" fontWeight="900" fontSize="24" letterSpacing="2" fill="#3b2112">
            {(category?.name ?? 'Notícias').toUpperCase()}
          </text>
        </g>
      )}
      
    </svg>
  )
}
