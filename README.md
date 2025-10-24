# 🌡️ React Dashboard — Live IoT Device Monitor

A real-time IoT dashboard built with **Next.js**, **MQTT.js**, and **Recharts**, designed to visualize live telemetry data from ESP32 and other IoT devices.  
Each connected device automatically appears in the live device table and the temperature chart updates dynamically in real time.

---

## 🚀 Features

- 📡 **MQTT Live Data Streaming** — Subscribes to a broker and updates instantly.
- 🔄 **Auto Device Detection** — New devices appear automatically in the grid.
- 📊 **Dynamic Charts** — Each device’s temperature trend shown in unique colors.
- ⚙️ **Configurable via `.env.local`** — Easy setup for MQTT broker and topic.
- 💻 **Next.js + React + TailwindCSS** — Modern, responsive frontend stack.

---

## 🧩 Project Structure

```
react-dashboard-livedevices/
├── src/
│   ├── components/
│   │   ├── LiveTempChart.tsx      # Real-time temperature graph
│   │   ├── DeviceTable.tsx        # Displays live devices and stats
│   │   └── MqttClient.ts          # Handles MQTT connection and data parsing
│   ├── app/
│   │   └── page.tsx               # Main dashboard page
│   └── styles/
│       └── globals.css
├── public/                        # Images, icons, static assets
├── .env.example                   # Example environment file
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Setup Instructions

### 1. Clone the Repository

```bash
git clone git@github.com:sonysunny-com/react-dashboard-livedevices.git
cd react-dashboard-livedevices
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_MQTT_URL=ws://test.mosquitto.org:8080/mqtt
NEXT_PUBLIC_MQTT_TOPIC=plant/lineA/st1/esp32-01/telemetry
```

You can replace the broker URL and topic with your own.

---

## 🧠 Sample MQTT Payload

```json
{
  "deviceId": "esp32-12",
  "ts": 1730006401223,
  "fw": "1.0.5",
  "rssi": -58,
  "sensors": { "temp_c": 29.2 }
}
```

---

## ▶️ Running the Project

**Development:**
```bash
npm run dev
```

**Production Build:**
```bash
npm run build
npm start
```

The app runs at [http://localhost:3000](http://localhost:3000).

---

## 📊 Live MQTT Simulation Example

```js
import mqtt from 'mqtt'

const url = 'ws://test.mosquitto.org:8080/mqtt'
const topic = 'plant/lineA/st1/esp32-01/telemetry'
const client = mqtt.connect(url)

setInterval(() => {
  const msg = JSON.stringify({
    deviceId: 'esp32-' + Math.floor(Math.random() * 50),
    ts: Date.now(),
    sensors: { temp_c: (25 + Math.random() * 5).toFixed(2) }
  })
  client.publish(topic, msg)
  console.log('Sent:', msg)
}, 5000)
```

---

## 🧰 Tech Stack

| Category | Tools |
|-----------|--------|
| Frontend Framework | Next.js (React 18) |
| Styling | TailwindCSS |
| Charts | Recharts |
| Realtime Messaging | MQTT.js (WebSocket over MQTT) |
| Language | TypeScript |
| Deployment | Vercel / Netlify / Docker (optional) |

---

## 🧪 Notes

- Ensure your MQTT broker supports **WebSocket** (e.g., Mosquitto with `8080/mqtt`).
- Each new device ID gets a random color in the chart for easy tracking.
- Designed for live IoT telemetry (ESP32, STM32, Raspberry Pi, etc.).

---

## 🧑‍💻 Author

**Sony Sunny**  
🌐 [sonysunny.com](https://sonysunny.com)  
📘 [LinkedIn](https://linkedin.com/in/sonysunny028)  
📷 [Instagram](https://instagram.com/sonysunny028)

---

## 📝 License

This project is open-source under the **MIT License**.
