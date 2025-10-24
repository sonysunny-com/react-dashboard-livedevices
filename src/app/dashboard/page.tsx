"use client";

import dynamic from "next/dynamic";
import LiveTempChart from "@/components/LiveTempChart";
import DeviceTable from "@/components/DeviceTable";
import Link from "next/link";
import Image from "next/image";

const MqttKpi = dynamic(() => import("References/MqttKpi"), { ssr: false });
const LiveKpiGrid = dynamic(() => import("@/components/LiveKpiGrid"), { ssr: false });

export default function DashboardPage() {
  return (
    <main className="min-h-[80vh] bg-white text-black">
      <section className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center rounded-2xl bg-black border border-lime-200 p-2">
          <div>
            <h1 className="text-3xl md:text-4xl text-white font-extrabold tracking-tight">
              Embedded Telemetry Dashboard
            </h1>
            <p className="text-gray-400 mt-2">
              React + Tailwind + Recharts • Realtime via WebSocket/MQTT by Sony
              Sunny
            </p>
          </div>
          <div className="relative h-24 md:h-32 flex flex-col items-center justify-center space-y-2">
            <Link
              href="https://sonysunny.com"
              target="_blank" // Opens in new tab
              rel="noopener noreferrer" //security best practice when using target="_blank"
              className="relative w-60 h-16 md:w-60 md:h-24"
            >
              <Image
                src="/sony-logo-01.png"
                alt="SonySunny logo"
                fill
                className="object-contain object-center rounded-lg hover:scale-105 transition-transform duration-200"
              />
            </Link>
            {/* <p className="text-gray-400 text-sm items-center">
              Connecting Code, Circuits, and the Cloud
            </p> */}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-10">
          <div className="rounded-2xl border p-4 shadow-sm">
            <div className="text-sm text-gray-500">Live Temp (°C)</div>
            <div className="mt-2">
              <LiveTempChart />
            </div>
          </div>
          <div className="rounded-2xl border p-4 shadow-sm">
            <div className="text-sm text-gray-500">MQTT KPI</div>
            <div className="mt-3">
              <LiveKpiGrid />
            </div>
          </div>
          <div className="rounded-2xl border p-4 shadow-sm">
            <div className="text-sm text-gray-500">Alerts</div>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="rounded-xl bg-yellow-50 border border-yellow-200 p-2">
                temp drift &gt; 2°C in 60s
              </li>
              <li className="rounded-2xl bg-red-50 border border-red-200 p-2">
                esp32-02 packet loss 12%
              </li>
              <li className="rounded-2xl bg-blue-50 border border-blue-200 p-2">
                stm32-07 firmware update available
              </li>
            </ul>
          </div>
        </div>

        {/* NEW: Live device columns (full-width card) */}
        {/* <div className="rounded-2xl border p-4 shadow-sm mt-8"> */}
          {/* <div className="text-sm text-gray-500 mb-2">Live Devices</div> */}
          {/* <DeviceColumns /> */}
        {/* </div> */}

        <div className="mt-8 ">
          <DeviceTable />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: MQTTX Explorer */}
          <article className="rounded-2xl border bg-white/70 backdrop-blur p-6 shadow-sm">
            <header className="mb-4 flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black text-white text-sm font-semibold">
                MQ
              </span>
              <h2 className="text-lg font-semibold tracking-tight">
                MQTTX Explorer
              </h2>
            </header>

            <ol className="list-decimal pl-5 space-y-6">
              <li>
                <h3 className="font-medium">Install MQTTX</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-600 leading-relaxed">
                  <li>Download MQTTX (GUI) for your OS and install it.</li>
                  <li>
                    Open the app — you’ll see “Connections”, “Messages”, and a
                    big “+”.
                  </li>
                </ul>
              </li>

              <li>
                <h3 className="font-medium">Create a Connection</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700 leading-relaxed">
                  <li>Click “+ New Connection”.</li>
                  <li>
                    Fill the fields:
                    <ul className="mt-2 list-disc pl-5">
                      <li>
                        <strong>Name:</strong>{" "}
                        <code className="px-1 rounded bg-gray-100">
                          test.mosquitto.org
                        </code>
                      </li>
                      <li>
                        <strong>Client ID:</strong>{" "}
                        <code className="px-1 rounded bg-gray-100">
                          mqttx-test-xyz
                        </code>{" "}
                        or default
                      </li>
                      <li>
                        <strong>Protocol:</strong>
                        <ul className="mt-1 list-disc pl-5">
                          <li>MQTT/TCP → 1883 / 8883</li>
                          <li>
                            MQTT over WebSocket → 8081 / 443 (path{" "}
                            <code className="px-1 rounded bg-gray-100">
                              /mqtt
                            </code>{" "}
                            if required)
                          </li>
                        </ul>
                      </li>
                      <li>
                        <strong>Host:</strong>{" "}
                        <code className="px-1 rounded bg-gray-100">
                          localhost
                        </code>{" "}
                        or broker IP
                      </li>
                      <li>
                        <strong>Port:</strong> 1883, 8883, 8083, etc.
                      </li>
                    </ul>
                  </li>
                  <li>Auth tab: username/password if needed.</li>
                  <li>SSL/TLS tab: enable and add certs if required.</li>
                  <li>
                    Click <strong>Connect</strong>.
                  </li>
                </ul>
              </li>

              <li>
                <h3 className="font-medium">
                  Subscribe to Your Telemetry Topic
                </h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700 leading-relaxed">
                  <li>Select your connection (green dot = connected).</li>
                  <li>Click “+ New Subscription”.</li>
                  <li>
                    Example topics:
                    <ul className="mt-2 list-disc pl-5">
                      <li>
                        <code className="px-1 rounded bg-gray-100">
                          plant/lineA/st1/esp-01/telemetry
                        </code>{" "}
                        (single device)
                      </li>
                      <li>
                        <code className="px-1 rounded bg-gray-100">
                          plant/lineA/st1/+/telemetry
                        </code>{" "}
                        (all devices)
                      </li>
                      <li>
                        <code className="px-1 rounded bg-gray-100">#</code>{" "}
                        (debugging)
                      </li>
                    </ul>
                  </li>
                  <li>QoS = 0 or 1, then Confirm.</li>
                </ul>
              </li>

              <li>
                <h3 className="font-medium">Publish a Test Message</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700 leading-relaxed">
                  <li>Click “+ New Message”. Select the same connection.</li>
                  <li>
                    <strong>Topic:</strong>{" "}
                    <code className="px-1 rounded bg-gray-100">
                      plant/lineA/st1/esp32-01/telemetry
                    </code>
                  </li>
                  <li>
                    <strong>Payload (JSON):</strong>
                    <pre className="mt-3 overflow-x-auto rounded-lg bg-gray-900 p-4 text-xs leading-relaxed text-gray-50">
                      {`{
  "deviceId": "esp32-10",
  "ts": 1730006401223,
  "fw": "1.0.5",
  "rssi": -58,
  "sensors": { "temp_c": 29.2 }
}`}
                    </pre>
                  </li>
                  <li>QoS 0 or 1, Retain OFF → Publish.</li>
                </ul>
              </li>

              <li>
                <h3 className="font-medium">Simulate Device vs Dashboard</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700 leading-relaxed">
                  <li>
                    Device publishes →{" "}
                    <code className="px-1 rounded bg-gray-100">
                      plant/lineA/st1/esp32-01/telemetry
                    </code>
                  </li>
                  <li>
                    Dashboard subscribes →{" "}
                    <code className="px-1 rounded bg-gray-100">
                      plant/lineA/st1/+/telemetry
                    </code>
                  </li>
                  <li>Use two MQTTX windows to simulate both roles.</li>
                </ul>
              </li>

              <li>
                <h3 className="font-medium">Troubleshooting</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700 leading-relaxed">
                  <li>
                    <strong>Connection refused:</strong> host/port/protocol/TLS
                    mismatch.
                  </li>
                  <li>
                    <strong>Auth failed:</strong> check username/password &
                    ACLs.
                  </li>
                  <li>
                    <strong>No messages:</strong> topic mismatch
                    (case-sensitive); try{" "}
                    <code className="px-1 rounded bg-gray-100">#</code>.
                  </li>
                  <li>
                    <strong>Session taken over (142):</strong> unique Client
                    IDs.
                  </li>
                  <li>
                    <strong>Retained stale:</strong> publish empty payload with
                    Retain ON to clear.
                  </li>
                </ul>
              </li>

              <li>
                <h3 className="font-medium">Recommended Topic Structure</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700 leading-relaxed">
                  <li>
                    <strong>Telemetry:</strong>{" "}
                    <code className="px-1 rounded bg-gray-100">
                      devices/&lt;deviceId&gt;/telemetry
                    </code>
                  </li>
                  <li>
                    <strong>Status:</strong>{" "}
                    <code className="px-1 rounded bg-gray-100">
                      devices/&lt;deviceId&gt;/status
                    </code>{" "}
                    →{" "}
                    <code className="px-1 rounded bg-gray-100">{`{"status":"online"}`}</code>{" "}
                    (Retain ON)
                  </li>
                  <li>
                    <strong>Commands:</strong>{" "}
                    <code className="px-1 rounded bg-gray-100">
                      devices/&lt;deviceId&gt;/cmd
                    </code>
                  </li>
                  <li>
                    <strong>Events:</strong>{" "}
                    <code className="px-1 rounded bg-gray-100">
                      devices/&lt;deviceId&gt;/events
                    </code>
                  </li>
                </ul>
              </li>

              <li>
                <h3 className="font-medium">Test Matrix</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700 leading-relaxed">
                  <li>QoS: 0 → 1 → 2</li>
                  <li>Retain: ON / OFF</li>
                  <li>
                    Wildcards:{" "}
                    <code className="px-1 rounded bg-gray-100">
                      devices/+/telemetry
                    </code>
                    ,{" "}
                    <code className="px-1 rounded bg-gray-100">devices/#</code>
                  </li>
                  <li>Two clients (publisher + subscriber)</li>
                </ul>
              </li>
            </ol>
          </article>

          {/* Card 2: Web Socket Mock */}
          <article className="rounded-2xl border bg-white/70 backdrop-blur p-6 shadow-sm">
            <header className="mb-4 flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black text-white text-sm font-semibold">
                WS
              </span>
              <h2 className="text-lg font-semibold tracking-tight">
                Web Socket Mock
              </h2>
            </header>
            <ol className="list-decimal pl-5 space-y-6">
              <li>
                <h3 className="font-medium">Run the project</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-600 leading-relaxed">
                  <li>
                    Open the project files in VScode and in terminal run <code className="px-1 rounded bg-gray-100">npm run dev</code>
                  </li>
                </ul>
              </li>
              <li>
                <h3 className="font-medium">Test the telemetry</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-600 leading-relaxed">
                  <li>
                    Open one more terminal and run <code className="px-1 rounded bg-gray-100">node scripts/publish.mjs</code>
                  </li>
                </ul>
              </li>
              <li>
                <h3 className="font-medium">(Optional)Run the Mock Server</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-600 leading-relaxed">
                  <li>
                    Open new terminal and run <code className="px-1 rounded bg-gray-100">node scripts/ws-mock.js</code>
                  </li>
                </ul>
              </li>
            </ol>
          </article>
        </div>
      </section>
    </main>
  );
}
