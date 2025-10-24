"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import mqtt, { MqttClient } from "mqtt";
import { reverse } from "dns";

type Payload = {
  deviceId?: string;
  ts?: number;
  fw?: string;
  rssi?: number;
  sensors?: { temp_c?: number; [k: string]: any };
  status?: string;
  [k: string]: any;
};

type DeviceState = {
  last: Required<{ ts: number }> & Payload;
};

function deviceIdFromTopic(topic: string): string | undefined {
  // plant/lineA/st1/esp32-01/telemetry -> "esp32-01"
  const parts = topic.split("/");
  if (!parts.length) return;
  return parts[parts.length - 1] === "telemetry"
    ? parts[parts.length - 2]
    : parts[parts.length - 1];
}

export default function LiveKpiGrid() {
  const clientRef = useRef<MqttClient | null>(null);
  const [devices, setDevices] = useState<Map<string, DeviceState>>(new Map());
  const [order, setOrder] = useState<string[]>([]); // render order (append new devices)

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_MQTT_URL || "ws://localhost:8083/mqtt";
    const subTopic =
      process.env.NEXT_PUBLIC_MQTT_TOPIC || "plant/lineA/st1/+/telemetry";

    const clientId = "kpi-" + Math.random().toString(16).slice(2, 8);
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

      setDevices((prev) => {
        const next = new Map(prev);
        const current = next.get(id);
        next.set(id, { last: { ...(current?.last ?? {}), ...msg, ts } });
        return next;
      });

      // append new devices to the end
      setOrder((prev) => (prev.includes(id) ? prev : [...prev, id]));
    });

    client.on("error", console.error);

    return () => {
      client.end(true);
    };
  }, []);

  const list = useMemo(
    () => 
    [...order]
    .reverse()
    .map((id) => ({ id, data: devices.get(id)! }))
    .filter(Boolean),
    [order, devices]
  );

  if (list.length === 0) {
    return (
      <div className="text-sm text-gray-500">
        Waiting for telemetry… Subscribe topic:&nbsp;
        <code className="px-1 rounded bg-gray-100">
          {process.env.NEXT_PUBLIC_MQTT_TOPIC || "plant/lineA/st1/+/telemetry"}
        </code>
      </div>
    );
  }

  return (
    <div
      className="
      grid grid-cols-2 gap-4
      auto-rows-[180px]   /* each row is 180px tall */
      h-[180px]           /* show exactly ONE row (i.e., 2 tiles) */
      overflow-y-auto     /* scroll to see more rows */
      snap-y snap-mandatory
    "
    >
      {list.map(({ id, data }) => {
        const last = data.last;
        const temp = last.sensors?.temp_c;
        const status = last.status ?? "—";

        return (
          <article
            key={id}
            className="h-full rounded-xl border p-4 shadow-sm bg-white snap-start"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold truncate" title={id}>
                {id}
              </h3>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  status === "ok"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                {status}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="text-gray-500">Temp</div>
              <div className="text-lg font-semibold">
                {temp ?? "—"} <span className="text-xs">°C</span>
              </div>
            </div>

            <div className="mt-3 text-xs text-gray-500">
              {last.ts ? new Date(last.ts).toLocaleTimeString() : "—"}
            </div>
          </article>
        );
      })}
    </div>
  );
}
