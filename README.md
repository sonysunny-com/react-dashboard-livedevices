# React Embedded Dashboard (Next.js 15 · React 19)

Ready-to-run starter with:
- Recharts live line chart (WebSocket mock ready)
- MQTT over WebSockets KPI (connects to a real broker)
- Device table from a mock API
- TailwindCSS, TypeScript, Zustand

## Quick Start

```bash
npm install
cp .env.local.example .env.local
# Optionally edit .env.local for your broker URL & topic
npm run dev
```

Open http://localhost:3000/dashboard

### MQTT

By default, this project uses a public Mosquitto broker via WebSockets. You can publish JSON messages to your topic:

```json
{
  "deviceId": "esp32-01",
  "ts": 1730006400123,
  "sensors": {
    "temp_c": 24.8,
    "pressure_kpa": 101.7,
    "vbat": 3.83
  }
}
```

### Local WebSocket Mock (optional)

If you don't have live data yet, you can run a mock server that emits frames.

```bash
node scripts/ws-mock.js
```

Then edit `src/components/LiveTempChart.tsx` to use `ws://localhost:8081` (already set).
