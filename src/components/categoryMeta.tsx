import {
  Archive, Building2, CarFront, ChartColumnBig, Clapperboard, Coffee, Music, Megaphone, Flag, Globe2, GraduationCap,
  HeartPulse, Landmark, MapPin, MapPinned, Mic, Newspaper, PenLine, Siren, TrendingUp, Trophy,
  type LucideIcon,
} from 'lucide-react'

export const ICONS: Record<string, LucideIcon> = {
  'sao-luis': Landmark,
  imperatriz: MapPin,
  maranhao: MapPinned,
  politica: Megaphone,
  policia: Siren,
  acidentes: CarFront,
  saude: HeartPulse,
  educacao: GraduationCap,
  economia: TrendingUp,
  cidades: Building2,
  esportes: Trophy,
  cultura: Music,
  entretenimento: Clapperboard,
  brasil: Flag,
  mundo: Globe2,
  cafezinho: Coffee,
  colunas: PenLine,
  podcast: Mic,
  analise: ChartColumnBig,
  acervo: Archive,
}

export const iconFor = (slug?: string | null): LucideIcon => (slug && ICONS[slug]) || Newspaper

export const COLORS: Record<string, { bg: string; fg: string }> = {
  ambar: { bg: '#e89219', fg: '#3b2112' },
  vermelho: { bg: '#d2462b', fg: '#fff8ec' },
  azul: { bg: '#2f6db3', fg: '#fff8ec' },
  verde: { bg: '#3d8a57', fg: '#fff8ec' },
  rosa: { bg: '#df6497', fg: '#3b2112' },
  marrom: { bg: '#3b2112', fg: '#faf5e9' },
}

export const colorFor = (c?: string | null) => COLORS[c ?? 'ambar'] ?? COLORS.ambar
