/**
 * Minimal MQTT 3.1.1 client over WebSocket.
 * No native modules — works in Expo managed workflow.
 * Supports: CONNECT, PUBLISH (QoS 0/1), SUBSCRIBE, UNSUBSCRIBE, PINGREQ, DISCONNECT.
 */

export interface MqttConnectOptions {
  host: string;
  port: number;
  path: string;
  protocol: 'ws' | 'wss';
  clientId: string;
  username?: string;
  password?: string;
  keepalive: number;
  clean: boolean;
}

type MqttCallbacks = {
  connect: () => void;
  close: (code: number, reason: string) => void;
  error: (err: Error) => void;
  message: (topic: string, payload: string, retained: boolean, qos: number) => void;
};

export class MqttClient {
  private ws: WebSocket | null = null;
  private listeners: Partial<{ [K in keyof MqttCallbacks]: MqttCallbacks[K][] }> = {};
  private keepaliveHandle: ReturnType<typeof setInterval> | null = null;
  private packetId = 0;

  on<K extends keyof MqttCallbacks>(event: K, cb: MqttCallbacks[K]) {
    if (!this.listeners[event]) this.listeners[event] = [] as any;
    (this.listeners[event] as any[]).push(cb);
  }

  off<K extends keyof MqttCallbacks>(event: K, cb: MqttCallbacks[K]) {
    this.listeners[event] = (this.listeners[event] as any[])?.filter((c: any) => c !== cb) as any;
  }

  private emit<K extends keyof MqttCallbacks>(event: K, ...args: Parameters<MqttCallbacks[K]>) {
    (this.listeners[event] as ((...a: any[]) => void)[] | undefined)?.forEach(cb => cb(...args));
  }

  connect(opts: MqttConnectOptions) {
    const url = `${opts.protocol}://${opts.host}:${opts.port}${opts.path}`;
    try {
      this.ws = new WebSocket(url, 'mqtt');
    } catch (e) {
      this.emit('error', new Error(`Cannot open WebSocket: ${e}`));
      return;
    }
    this.ws.binaryType = 'arraybuffer';
    this.ws.onopen = () => this.sendConnect(opts);
    this.ws.onmessage = (e) => this.handlePacket(new Uint8Array(e.data as ArrayBuffer));
    this.ws.onclose = (e) => { this.stopKeepalive(); this.emit('close', e.code, e.reason ?? ''); };
    this.ws.onerror = () => this.emit('error', new Error('WebSocket connection failed'));
  }

  disconnect() {
    this.stopKeepalive();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try { this.ws.send(new Uint8Array([0xE0, 0x00])); } catch {}
      this.ws.close();
    }
    this.ws = null;
  }

  subscribe(topic: string, qos: 0 | 1 | 2 = 0) {
    const id = this.nextId();
    const body = new Uint8Array([id >> 8, id & 0xFF, ...this.encStr(topic), qos]);
    this.rawSend(0x82, body);
  }

  unsubscribe(topic: string) {
    const id = this.nextId();
    const body = new Uint8Array([id >> 8, id & 0xFF, ...this.encStr(topic)]);
    this.rawSend(0xA2, body);
  }

  publish(topic: string, payload: string, qos: 0 | 1 | 2 = 0, retain = false) {
    let flags = retain ? 0x01 : 0;
    flags |= (qos & 0x03) << 1;
    const topicB = this.encStr(topic);
    const payloadB = [...new TextEncoder().encode(payload)];
    let body: number[];
    if (qos === 0) {
      body = [...topicB, ...payloadB];
    } else {
      const id = this.nextId();
      body = [...topicB, id >> 8, id & 0xFF, ...payloadB];
    }
    this.rawSend(0x30 | flags, new Uint8Array(body));
  }

  get isConnected() {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  // ── Private helpers ──────────────────────────────────────────────────────────

  private sendConnect(opts: MqttConnectOptions) {
    let flags = opts.clean ? 0x02 : 0x00;
    if (opts.username) flags |= 0x80;
    if (opts.password) flags |= 0x40;
    const ka = opts.keepalive;
    let body: number[] = [
      0x00, 0x04, 0x4D, 0x51, 0x54, 0x54, // "MQTT"
      0x04, flags,
      (ka >> 8) & 0xFF, ka & 0xFF,
      ...this.encStr(opts.clientId),
    ];
    if (opts.username) body = [...body, ...this.encStr(opts.username)];
    if (opts.password) body = [...body, ...this.encStr(opts.password)];
    this.rawSend(0x10, new Uint8Array(body));
  }

  private handlePacket(data: Uint8Array) {
    const type = (data[0] >> 4) & 0x0F;
    switch (type) {
      case 2: { // CONNACK
        const rc = data[3];
        if (rc === 0) {
          this.emit('connect');
          this.startKeepalive(60);
        } else {
          const msgs = ['', 'Bad protocol version', 'Client ID rejected', 'Server unavailable', 'Bad credentials', 'Not authorized'];
          this.emit('error', new Error(msgs[rc] ?? `Connection refused (code ${rc})`));
          this.ws?.close();
        }
        break;
      }
      case 3: { // PUBLISH
        let pos = 1;
        let remLen = 0, mult = 1;
        do { remLen += (data[pos] & 0x7F) * mult; mult *= 128; } while (data[pos++] & 0x80);
        const topicLen = (data[pos] << 8) | data[pos + 1]; pos += 2;
        const topic = new TextDecoder().decode(data.slice(pos, pos + topicLen)); pos += topicLen;
        const qos = (data[0] >> 1) & 0x03;
        const retained = (data[0] & 0x01) !== 0;
        if (qos > 0) {
          const pktId = (data[pos] << 8) | data[pos + 1]; pos += 2;
          if (qos === 1) this.rawSend(0x40, new Uint8Array([pktId >> 8, pktId & 0xFF]));
        }
        const payload = new TextDecoder().decode(data.slice(pos));
        this.emit('message', topic, payload, retained, qos);
        break;
      }
      case 13: break; // PINGRESP — ignore
    }
  }

  private rawSend(type: number, payload: Uint8Array) {
    if (this.ws?.readyState !== WebSocket.OPEN) return;
    const len = payload.length;
    const lenBytes: number[] = [];
    let x = len;
    do {
      let b = x % 128; x = Math.floor(x / 128);
      if (x > 0) b |= 0x80;
      lenBytes.push(b);
    } while (x > 0);
    if (lenBytes.length === 0) lenBytes.push(0);
    this.ws.send(new Uint8Array([type, ...lenBytes, ...payload]));
  }

  private encStr(s: string): number[] {
    const b = new TextEncoder().encode(s);
    return [(b.length >> 8) & 0xFF, b.length & 0xFF, ...b];
  }

  private nextId(): number {
    this.packetId = (this.packetId % 65535) + 1;
    return this.packetId;
  }

  private startKeepalive(secs: number) {
    this.stopKeepalive();
    this.keepaliveHandle = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(new Uint8Array([0xC0, 0x00]));
    }, secs * 750);
  }

  private stopKeepalive() {
    if (this.keepaliveHandle) { clearInterval(this.keepaliveHandle); this.keepaliveHandle = null; }
  }
}
