import { create } from 'zustand'

export type DeviceRow = {
  id: string
  fw?: string
  rssi?: number
  lastSeen: number
  status: 'online' | 'warning' | 'offline'
}

type State = {
  byId: Record<string, DeviceRow>
  upsertFromTelemetry: (msg: any) => void
  tick: () => void
}

const ONLINE_MS = 20_000     // ≤20s = online
const WARNING_MS = 2 * 60_000 // 20s..2min = warning (stale)
const nowStatus = (lastSeen: number): DeviceRow['status'] => {
  const age = Date.now() - lastSeen
  if (age <= ONLINE_MS) return 'online'
  if (age <= WARNING_MS) return 'warning'
  return 'offline'
}

export const useDevicesStore = create<State>((set, get) => ({
  byId: {},
  upsertFromTelemetry: (msg) => {
    const id = msg?.deviceId ?? 'unknown'
    const ts = typeof msg?.ts === 'number'
      ? (msg.ts < 2_000_000_000 ? msg.ts * 1000 : msg.ts)
      : Date.parse(msg?.ts) || Date.now()

    const next = { ...get().byId }
    const prev = next[id]
    const row: DeviceRow = {
      id,
      fw: msg?.fw ?? prev?.fw,
      rssi: msg?.rssi ?? prev?.rssi,
      lastSeen: ts,
      status: nowStatus(ts),
    }
    next[id] = row
    set({ byId: next })
  },
  tick: () => {
    const next = { ...get().byId }
    let changed = false
    for (const id of Object.keys(next)) {
      const r = next[id]
      const newStatus = nowStatus(r.lastSeen)
      if (r.status !== newStatus) {
        next[id] = { ...r, status: newStatus }
        changed = true
      }
    }
    if (changed) set({ byId: next })
  }
}))
