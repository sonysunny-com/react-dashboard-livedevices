"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import mqtt, { MqttClient } from "mqtt";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Payload = {
  deviceId?: string;
  ts?: number;
  fw?: string;
  rssi?: number;
  sensors?: {
    temp_c?: number;
    [k: string]: any;
  };
  status?: string;
  [k: string]: any;
};

type DeviceState = {
  last: Required<{ ts: number }> & Payload;
  history: Array<{ ts: number; temp_c?: number }>;
};

function deviceIdFromTopic(topic: string): string | undefined {
  // plant/lineA/st1/esp32-01/telemetry -> "esp32-01"
  const parts = topic.split("/");
  if (!parts.length) return;
  return parts[parts.length - 1] === "telemetry"
    ? parts[parts.length - 2]
    : parts[parts.length - 1];
}

export default function DeviceColumns() {
  const clientRef = useRef<MqttClient | null>(null);
  const [devices, setDevices] = useState<Map<string, DeviceState>>(new Map());
  const [order, setOrder] = useState<string[]>([]);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_MQTT_URL || "ws://localhost:8083/mqtt";
    const subTopic =
      process.env.NEXT_PUBLIC_MQTT_TOPIC || "plant/lineA/st1/+/telemetry";

    const clientId = "dashboard-" + Math.random().toString(16).slice(2, 8);
    const client = mqtt.connect(url, {
      clientId,
      clean: true,
      keepalive: 30,
      protocolVersion: 5,
      // username: process.env.NEXT_PUBLIC_MQTT_USERNAME,
      // password: process.env.NEXT_PUBLIC_MQTT_PASSWORD,
    });
    clientRef.current = client;

    client.on("connect", () => {
      client.subscribe(subTopic, { qos: 0 });
    });

    client.on("message", (topic, payload) => {
      let msg: Payload = {};
      try {
        msg = JSON.parse(payload.toString());
      } catch {
        return; // ignore non-JSON
      }

      const id = msg.deviceId || deviceIdFromTopic(topic);
      if (!id) return;

      const ts = msg.ts ?? Date.now();
      const temp = msg.sensors?.temp_c; // <-- your temperature

      setDevices((prev) => {
        const next = new Map(prev);
        const current = next.get(id);

        const history = (current?.history ?? []).slice(-59);
        history.push({ ts, temp_c: temp });

        next.set(id, {
          last: { ...(current?.last ?? {}), ...msg, ts },
          history,
        });
        return next;
      });

      setOrder((prev) => (prev.includes(id) ? prev : [...prev, id]));
    });

    client.on("error", console.error);

    return () => {
      client.end(true);
    };
  }, []);

  const deviceList = useMemo(
    () => order.map((id) => ({ id, data: devices.get(id)! })).filter(Boolean),
    [order, devices]
  );

  if (deviceList.length === 0) {
    return (
      <div className="text-sm text-gray-500">
        Waiting for telemetry… Subscribe topic:{" "}
        <code className="px-1 rounded bg-gray-100">
          {process.env.NEXT_PUBLIC_MQTT_TOPIC || "plant/lineA/st1/+/telemetry"}
        </code>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto pb-2">
      <div className="grid grid-flow-col auto-cols-[18rem] gap-4">
        {deviceList.map(({ id, data }) => {
          const last = data.last;
          const temp = last.sensors?.temp_c;
          const fw = last.fw ?? "—";
          const rssi = last.rssi ?? "—";
          return (
            <article key={id} className="rounded-2xl border bg-white shadow-sm p-4 flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="font-bold truncate" title={id}>{id}</div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    last.status === "ok"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {last.status ?? "—"}
                </span>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg border p-2">
                  <div className="text-gray-500">Temp</div>
                  <div className="text-lg font-semibold">
                    {temp ?? "—"}
                    <span className="text-xs">°C</span>
                  </div>
                </div>
                <div className="rounded-lg border p-2">
                  <div className="text-gray-500">RSSI</div>
                  <div className="text-lg font-semibold">
                    {rssi}
                    <span className="text-xs"> dBm</span>
                  </div>
                </div>
                <div className="rounded-lg border p-2 col-span-2 flex items-center justify-between">
                  <div className="text-gray-500">FW</div>
                  <div className="font-mono text-sm">{fw}</div>
                </div>
              </div>

              {/* Sparkline (temp_c) */}
              <div className="mt-3 h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.history}>
                    <XAxis dataKey="ts" hide />
                    <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
                    <Tooltip
                      formatter={(v: any) =>
                        typeof v === "number" ? v.toFixed(2) : v
                      }
                      labelFormatter={() => ""}
                    />
                    <Line
                      type="monotone"
                      dataKey="temp_c"
                      dot={false}
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Timestamp */}
              <div className="mt-2 text-xs text-gray-500">
                {last.ts ? new Date(last.ts).toLocaleTimeString() : "—"}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
