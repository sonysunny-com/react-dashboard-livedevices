'use client'
import { useEffect } from 'react'
import { useMqtt } from './useMqtt'
import { useDevicesStore } from '@/store/devices'

export function useMqttDevices() {
  const url = process.env.NEXT_PUBLIC_MQTT_URL!
  const topic = process.env.NEXT_PUBLIC_MQTT_TOPIC || 'plant/lineA/st1/esp32-01/telemetry'

  const msgs = useMqtt({ url, topic })
  const upsert = useDevicesStore(s => s.upsertFromTelemetry)
  const tick = useDevicesStore(s => s.tick)

  // feed new telemetry into the table
  useEffect(() => {
    const m = msgs.at(-1)
    if (m) upsert(m)
  }, [msgs, upsert])

  // periodic status decay (online → warning → offline)
  useEffect(() => {
    const id = setInterval(() => tick(), 5_000)
    return () => clearInterval(id)
  }, [tick])
}
