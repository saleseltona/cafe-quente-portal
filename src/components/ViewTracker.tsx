'use client'
import { useEffect } from 'react'

/** Conta uma visualização por leitor e matéria a cada 6 horas. */
export function ViewTracker({ id }: { id: number | string }) {
  useEffect(() => {
    const key = `cq-v-${id}`
    try {
      const last = Number(localStorage.getItem(key) || 0)
      if (Date.now() - last < 6 * 3600e3) return
      localStorage.setItem(key, String(Date.now()))
    } catch {}
    fetch('/api/views', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }), keepalive: true }).catch(() => {})
  }, [id])
  return null
}
