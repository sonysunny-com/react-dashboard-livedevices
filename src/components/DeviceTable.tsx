'use client';

import { useEffect, useMemo } from 'react';
import { useDevicesStore } from '@/store/devices';
import { useMqttDevices } from '@/hooks/useMqttDevices';

type DeviceRow = {
  id: string;
  fw?: string;
  rssi?: number;
  status?: 'online' | 'warning' | 'offline' | string;
  lastSeen?: number | string; // epoch ms or ISO string
};

const toMs = (v: unknown): number =>
  typeof v === 'number' ? v : typeof v === 'string' ? Date.parse(v) : 0;

export default function DeviceTable() {
  // Start MQTT → store wiring
  useMqttDevices();

  // Access rows from your Zustand store
  const byId = useDevicesStore((s) => s.byId as Record<string, DeviceRow>);

  // (Optional) placeholder for future seeding
  useEffect(() => {
    // no-op
  }, []);

  // Latest first: sort by lastSeen DESC
  const rows = useMemo(
    () =>
      Object.values(byId).sort(
        (a, b) => toMs(b.lastSeen) - toMs(a.lastSeen)
      ),
    [byId]
  );

  const badgeClasses = (st?: string) =>
    'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ' +
    (st === 'online'
      ? 'bg-green-100 text-green-800'
      : st === 'warning'
      ? 'bg-yellow-100 text-yellow-800'
      : 'bg-gray-200 text-gray-700');

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left">Device</th>
            <th className="px-4 py-2 text-left">FW</th>
            <th className="px-4 py-2 text-left">RSSI</th>
            <th className="px-4 py-2 text-left">Last seen</th>
            <th className="px-4 py-2 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="px-4 py-4 text-gray-500" colSpan={5}>
                Waiting for telemetry…
              </td>
            </tr>
          ) : (
            rows.map((d) => {
              const ms = toMs(d.lastSeen);
              const lastSeenText = ms ? new Date(ms).toLocaleTimeString() : '—';
              return (
                <tr key={d.id} className="odd:bg-white even:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{d.id}</td>
                  <td className="px-4 py-2">{d.fw ?? '—'}</td>
                  <td className="px-4 py-2">
                    {typeof d.rssi === 'number' ? `${d.rssi} dBm` : '—'}
                  </td>
                  <td className="px-4 py-2">{lastSeenText}</td>
                  <td className="px-4 py-2">
                    <span className={badgeClasses(d.status)}>{d.status ?? '—'}</span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
