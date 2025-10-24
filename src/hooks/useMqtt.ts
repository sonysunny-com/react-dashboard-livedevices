"use client";
import mqtt from "mqtt"; // ✅ v4 default export works in Next.js
import * as React from "react";

type Params = {
  url: string;
  topic: string;
  username?: string;
  password?: string;
};

function ensureMqttPath(u: string) {
  try {
    const parsed = new URL(u);
    if (!parsed.pathname || parsed.pathname === "/") parsed.pathname = "/mqtt";
    return parsed.toString();
  } catch {
    return u.endsWith("/mqtt") ? u : u + "/mqtt";
  }
}

export function useMqtt({ url, topic, username, password }: Params) {
  const [messages, setMessages] = React.useState<any[]>([]);
  const clientRef = React.useRef<mqtt.MqttClient | null>(null);

  React.useEffect(() => {
    if (!url || !topic) return;
    const wsUrl = ensureMqttPath(url);

    const clientId =
      "react-dashboard-" + Math.random().toString(16).slice(2, 8);

    const client = mqtt.connect(wsUrl, {
      clientId,
      username,
      password,
      protocolVersion: 5,
      clean: true,
      keepalive: 30,
    });

    clientRef.current = client;

    const onConnect = () =>
      client.subscribe(
        topic,
        (err) => err && console.error("MQTT subscribe error:", err)
      );
    const onMessage = (_t: string, payload: Buffer) => {
      try {
        setMessages((m) => [...m, JSON.parse(payload.toString())]);
      } catch (e) {
        console.error("MQTT JSON parse error:", e);
      }
    };
    const onError = (e: unknown) => console.error("MQTT client error:", e);

    client.on("connect", onConnect);
    client.on("message", onMessage);
    client.on("error", onError);

    return () => {
      client.off("connect", onConnect);
      client.off("message", onMessage);
      client.off("error", onError);
      client.end(true);
    };
  }, [url, topic, username, password]);

  return messages;
}
