import mqtt from 'mqtt'
const url = 'ws://test.mosquitto.org:8080/mqtt'
const topic = 'plant/lineA/st1/esp32-01/telemetry'

const client = mqtt.connect(url)
client.on('connect', () => {
  console.log('Publisher connected')
  setInterval(() => {
    const msg = JSON.stringify({
      deviceId: 'esp32-02',
      ts: Date.now(),
      fw:"1.0.4",
      rssi: -70,
      sensors: { temp_c: (25 + Math.random() * 5).toFixed(2) }
    })
    client.publish(topic, msg)
    console.log('sent', msg)
  }, 5000)

  setInterval(() => {
    const msg = JSON.stringify({
      deviceId: 'esp32-03',
      ts: Date.now(),
      fw:"1.0.4",
      rssi: -70,
      sensors: { temp_c: (75 + Math.random() * 5).toFixed(2) }
    })
    client.publish(topic, msg)
    console.log('sent', msg)
  }, 5000)

  
})
