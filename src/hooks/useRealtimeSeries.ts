'use client'
import { useEffect, useRef, useState } from 'react'

export function useRealtimeSeries<T = any>(url: string, keepMs = 60_000) {
  const [data, setData] = useState<T[]>([])
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    const ws = new WebSocket(url)
    wsRef.current = ws
    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse((evt as MessageEvent).data as any)
        setData((prev) => {
          const next = [...prev, msg as T]
          const cutoff = Date.now() - keepMs
          return next.filter((d: any) => (d.ts ?? 0) >= cutoff)
        })
      } catch (e) {
        console.error(e)
      }
    }
    ws.onerror = console.error
    return () => ws.close()
  }, [url, keepMs])

  return data
}
