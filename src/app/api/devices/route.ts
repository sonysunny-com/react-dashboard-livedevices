import { NextResponse } from 'next/server'

export async function GET() {
  const now = Date.now();
  const devices = [
    { id: 'esp32-01', fw: '1.0.3', rssi: -54, lastSeen: now - 2_000, status: 'online' },
    { id: 'esp32-02', fw: '1.0.1', rssi: -67, lastSeen: now - 65_000, status: 'warning' },
    { id: 'stm32-07', fw: '2.2.0', rssi: -80, lastSeen: now - 600_000, status: 'offline' },
  ];
  return NextResponse.json(devices);
}
