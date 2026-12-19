import type { Metadata, Viewport } from 'next'
import { Archivo, Fraunces, Source_Serif_4 } from 'next/font/google'
import React from 'react'
import { Analytics } from '@vercel/analytics/next'
import './styles.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { DemoBanner } from '@/components/DemoBanner'
import { themeScript } from '@/components/ThemeToggle'
import { getSettings } from '@/lib/payload'
import { SITE_URL } from '@/lib/site'

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', axes: ['SOFT', 'WONK', 'opsz'], display: 'swap' })
const sourceSerif = Source_Serif_4({ subsets: ['latin'], variable: '--font-source-serif', display: 'swap' })
const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo', axes: ['wdth'], display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const name = s.siteName ?? 'Café Quente'
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${name} · Notícias de São Luís e do Maranhão`, template: `%s · ${name}` },
    description: s.description ?? undefined,
    alternates: { canonical: '/', types: { 'application/rss+xml': '/feed.xml' } },
    openGraph: { siteName: name, locale: 'pt_BR', type: 'website' },
    twitter: { card: 'summary_large_image' },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf5e9' },
    { media: '(prefers-color-scheme: dark)', color: '#1c110a' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fraunces.variable} ${sourceSerif.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-[var(--color-ambar)] focus:px-4 focus:py-2 focus:font-bold">
          Pular para o conteúdo
        </a>
        <DemoBanner />
        <Header />
        <main id="conteudo">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  )
}
