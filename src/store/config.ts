import { create } from 'zustand'

type State = {
  brokerUrl: string
  topic: string
  setConfig: (url: string, topic: string) => void
}

export const useConfigStore = create<State>((set) => ({
  brokerUrl: process.env.NEXT_PUBLIC_MQTT_URL || 'ws://test.mosquitto.org:8080',
  topic: process.env.NEXT_PUBLIC_MQTT_TOPIC || 'plant/lineA/st1/esp32-01/telemetry',
  setConfig: (url, topic) => set({ brokerUrl: url, topic })
}))
