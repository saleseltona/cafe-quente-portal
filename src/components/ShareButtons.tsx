'use client'
import { Check, Link2 } from 'lucide-react'
import { useState } from 'react'
import { SocialIcon } from './SocialIcons'

export function ShareButtons({ url, title, compact = false }: { url: string; title: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false)
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  const links = [
    { name: 'whatsapp', label: 'WhatsApp', href: `https://api.whatsapp.com/send?text=${t}%20${u}`, bg: '#25d366' },
    { name: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, bg: '#1877f2' },
    { name: 'x', label: 'X', href: `https://x.com/intent/post?url=${u}&text=${t}`, bg: '#111111' },
    { name: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${u}&text=${t}`, bg: '#2aa3df' },
  ]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Compartilhar">
      {!compact && <span className="kicker mr-1 text-[var(--ink-soft)]">Compartilhe</span>}
      {links.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`Compartilhar no ${l.label}`} className="grid h-9 w-9 place-items-center rounded-full border-2 border-[var(--color-cafe)] text-white transition hover:-translate-y-0.5 hover:shadow-[2px_2px_0_0_var(--ink)]" style={{ background: l.bg }}>
          <SocialIcon name={l.name} size={16} />
        </a>
      ))}
      <button type="button" onClick={copy} aria-label="Copiar link" className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[var(--ink)] px-3 text-xs font-bold transition hover:bg-[var(--color-ambar)] hover:text-[var(--color-cafe)]">
        {copied ? <Check size={14} strokeWidth={3} /> : <Link2 size={14} strokeWidth={3} />} {compact ? (copied ? 'Copiado' : 'Link') : copied ? 'Copiado' : 'Copiar link'}
      </button>
    </div>
  )
}
