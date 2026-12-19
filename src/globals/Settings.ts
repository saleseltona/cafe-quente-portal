import type { GlobalConfig } from 'payload'
import { adminOnly, anyone } from '../access/roles'
import { revalidateGlobal } from '../hooks/revalidate'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Configurações do portal',
  admin: { group: 'Administração' },
  access: { read: anyone, update: adminOnly },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'siteName', type: 'text', label: 'Nome', defaultValue: 'Café Quente' },
    { name: 'tagline', type: 'text', label: 'Assinatura', defaultValue: 'com Rogério Cafeteira' },
    { name: 'description', type: 'textarea', label: 'Descrição para Google', defaultValue: 'Notícias de São Luís e do Maranhão, com bastidores da política, servidas quentes.' },
    { name: 'allowJournalistPublish', type: 'checkbox', label: 'Jornalistas podem publicar matérias não sensíveis sem revisão', defaultValue: false },
    { name: 'demoMode', type: 'checkbox', label: 'Mostrar aviso de demonstração', defaultValue: true },
    {
      name: 'social',
      type: 'group',
      label: 'Redes sociais',
      fields: [
        { name: 'instagram', type: 'text', defaultValue: 'https://www.instagram.com/' },
        { name: 'facebook', type: 'text', defaultValue: 'https://www.facebook.com/' },
        { name: 'youtube', type: 'text', defaultValue: 'https://www.youtube.com/' },
        { name: 'tiktok', type: 'text', defaultValue: 'https://www.tiktok.com/' },
        { name: 'whatsapp', type: 'text', label: 'WhatsApp da redação (só números, com DDD)', defaultValue: '5598900000000' },
      ],
    },
    {
      name: 'adsense',
      type: 'group',
      label: 'Google AdSense',
      fields: [{ name: 'client', type: 'text', label: 'ID do editor (ca-pub-...)', validate: (v: string | null | undefined) => !v || /^ca-pub-\d+$/.test(v) || 'Formato: ca-pub-0000000000000000' }],
    },
  ],
}
