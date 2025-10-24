import { WebSocketServer } from 'ws';
const wss = new WebSocketServer({ port: 8081 });

wss.on('connection', (ws) => {
  console.log('Client connected');
  const id = setInterval(() => {
    const payload = {
      deviceId: 'esp32-01',
      ts: Date.now(),
      sensors: {
        temp_c: 22 + Math.random() * 3,
        pressure_kpa: 100 + Math.random() * 2,
        vbat: 3.7 + Math.random() * 0.1,
      },
    };
    ws.send(JSON.stringify(payload));
  }, 500);
  ws.on('close', () => clearInterval(id));
});

console.log('WS mock on ws://localhost:8081');
