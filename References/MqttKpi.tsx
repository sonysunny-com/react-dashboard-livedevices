'use client'
import { useMqtt } from '@/hooks/useMqtt'

export default function MqttKpi() {
  const url = process.env.NEXT_PUBLIC_MQTT_URL
  const topic = process.env.NEXT_PUBLIC_MQTT_TOPIC || 'plant/lineA/st1/esp32-01/telemetry'

  const msgs = useMqtt({ url: url!, topic })
  const latest = msgs.at(-1)
  const temp = latest?.sensors?.temp_c ?? '—'

  return (
    <div className="rounded-2xl border border-gray-200 p-4 shadow-sm">
      <div className="text-sm text-gray-500">Temperature</div>
      <div className="text-3xl font-bold">{typeof temp === 'number' ? temp.toFixed(1) : temp} °C</div>
      <div className="text-xs text-gray-400 mt-1">device: {latest?.deviceId ?? '—'}</div>
    </div>
  )
}
