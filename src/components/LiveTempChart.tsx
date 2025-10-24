'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Label,
} from 'recharts';
import { useEffect, useMemo, useState } from 'react';
import { useMqtt } from '@/hooks/useMqtt';

type Msg = {
  deviceId?: string;
  ts?: number | string;
  sensors?: { temp_c?: number | string | null };
  [k: string]: any;
};


const toMs = (v: number | string | undefined): number => {
  if (typeof v === 'number') return v < 2_000_000_000 ? v * 1000 : v; // sec → ms
  const p = Date.parse(String(v ?? ''));
  return Number.isFinite(p) ? p : Date.now();
};

const toNum2 = (v: unknown): number | null => {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? Number(n.toFixed(2)) : null;
};

/* ===== Dynamic per-device colors (random but stable for the session) ===== */
const deviceColors = new Map<string, string>();
function getDeviceColor(id: string) {
  if (!deviceColors.has(id)) {
    const hue = Math.floor(Math.random() * 360);
    const color = `hsl(${hue}, 70%, 50%)`;
    deviceColors.set(id, color);
  }
  return deviceColors.get(id)!;
}

export default function LiveTempChart() {
  const url = process.env.NEXT_PUBLIC_MQTT_URL!;
  // Use wildcard so all devices are received (e.g., plant/lineA/st1/+/telemetry)
  const topic =
    process.env.NEXT_PUBLIC_MQTT_TOPIC || 'plant/lineA/st1/+/telemetry';

  // Expect an array of decoded messages
  const msgs = useMqtt({ url, topic }) as Msg[];

  // Buffer of last 2 minutes: { deviceId, ms, temp }
  const [buf, setBuf] = useState<
    Array<{ deviceId: string; ms: number; temp: number | null }>
  >([]);

  // React even if hook mutates the same array reference
  useEffect(() => {
    const m = msgs.at(-1);
    if (!m) return;

    const deviceId = m.deviceId ?? 'unknown';
    const ms = toMs(m.ts);
    const temp = toNum2(m.sensors?.temp_c);

    setBuf((prev) => {
      const next = [...prev, { deviceId, ms, temp }];
      const cutoff = Date.now() - 120_000; // 2 minutes
      return next.filter((p) => p.ms >= cutoff);
    });
  }, [msgs.length]); // <- key: depend on length, not reference

  // Pivot to one shared dataset: [{ ms, <devA>: temp, <devB>: temp, ... }, ...]
  const { data, deviceIds } = useMemo(() => {
    const rows = new Map<number, Record<string, number | null> & { ms: number }>();
    const ids = new Set<string>();

    for (const p of buf) {
      const bucket = Math.floor(p.ms / 1000) * 1000; // 1s buckets
      ids.add(p.deviceId);
      const row = rows.get(bucket) ?? { ms: bucket };
      row[p.deviceId] = p.temp;
      rows.set(bucket, row);
    }

    const arr = Array.from(rows.values()).sort((a, b) => a.ms - b.ms);

    // If only one point exists, seed a neighbor so a line & X-range appear
    if (arr.length === 1) {
      const only = arr[0];
      const clone = { ...only, ms: only.ms - 1000 };
      arr.unshift(clone);
    }

    return { data: arr, deviceIds: Array.from(ids).sort() };
  }, [buf]);

  const domainX =
    data.length > 0
      ? [data[0].ms - 500, data[data.length - 1].ms + 500]
      : [Date.now() - 60_000, Date.now()];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
          <XAxis
            type="number"
            dataKey="ms"
            domain={domainX}
            tickFormatter={(v) => new Date(v as number).toLocaleTimeString()}
            tick={{ fontSize: 12 }}
          >
            <Label value="Time" position="insideBottom" offset={-4} />
          </XAxis>

          <YAxis domain={[0, 300]} tick={{ fontSize: 12 }}>
            <Label value="Temp(°C)" angle={-90} position="insideLeft" offset={5} />
          </YAxis>

          <Tooltip
            labelFormatter={(v) => new Date(v as number).toLocaleTimeString()}
            formatter={(value: any, name) =>
              typeof value === 'number' ? [`${value.toFixed(2)} °C`, name] : ['—', name]
            }
          />
          <Legend />

          {deviceIds.map((id) => (
            <Line
              key={id}
              name={id}
              dataKey={id}
              type="monotone"
              stroke={getDeviceColor(id)}
              strokeWidth={2}
              dot // show dots so single points are visible
              connectNulls
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
