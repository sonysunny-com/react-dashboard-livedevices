declare module 'mqtt/dist/mqtt.min' {
  import type { IClientOptions, MqttClient } from 'mqtt';

  const mqtt: {
    connect: (url: string, opts?: IClientOptions) => MqttClient;
  };

  export default mqtt;
}
