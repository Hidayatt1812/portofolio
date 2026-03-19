import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Text } from '@/components/ui/text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { MqttClient } from '@/utils/mqtt-client';

// ── Types ─────────────────────────────────────────────────────────────────────
type Status = 'disconnected' | 'connecting' | 'connected' | 'error';
type QoS = 0 | 1 | 2;
type LogDir = 'rx' | 'tx' | 'sys' | 'err';
type InnerTab = 'log' | 'subscribe' | 'publish' | 'devices';

interface MqttConfig {
  host: string; port: string; path: string;
  protocol: 'ws' | 'wss';
  clientId: string; username: string; password: string; keepalive: string;
}
interface SavedDevice { id: string; name: string; config: MqttConfig; }
interface Subscription { topic: string; qos: QoS; count: number; }
interface LogEntry {
  id: string; ts: Date; dir: LogDir;
  topic: string; payload: string; qos?: number; retained?: boolean;
}

// ── Constants ─────────────────────────────────────────────────────────────────
const STORAGE_KEY = '@mqtt_devices';

const DEFAULT_CONFIG: MqttConfig = {
  host: 'broker.hivemq.com', port: '8000', path: '/mqtt',
  protocol: 'ws', clientId: `mqttool_${Math.random().toString(16).slice(2, 8)}`,
  username: '', password: '', keepalive: '60',
};

const PRESET_DEVICES: SavedDevice[] = [
  { id: 'p1', name: 'HiveMQ (Public)', config: { ...DEFAULT_CONFIG, host: 'broker.hivemq.com', port: '8000' } },
  { id: 'p2', name: 'EMQX (Public)', config: { ...DEFAULT_CONFIG, host: 'broker.emqx.io', port: '8083', clientId: `mqttool_${Math.random().toString(16).slice(2, 8)}` } },
  { id: 'p3', name: 'Mosquitto (Public)', config: { ...DEFAULT_CONFIG, host: 'test.mosquitto.org', port: '8080', clientId: `mqttool_${Math.random().toString(16).slice(2, 8)}` } },
];

const STATUS_COLOR: Record<Status, string> = {
  disconnected: Colors.textDim,
  connecting: Colors.gold,
  connected: Colors.success,
  error: Colors.danger,
};
const STATUS_LABEL: Record<Status, string> = {
  disconnected: 'Disconnected', connecting: 'Connecting…',
  connected: 'Connected', error: 'Error',
};
const DIR_COLOR: Record<LogDir, string> = {
  rx: Colors.success, tx: Colors.primaryLight, sys: Colors.textMuted, err: Colors.danger,
};
const DIR_ICON: Record<LogDir, string> = { rx: '↓', tx: '↑', sys: '⚙', err: '✕' };

function fmtTs(d: Date) {
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function QoSPicker({ value, onChange }: { value: QoS; onChange: (q: QoS) => void }) {
  return (
    <View style={s.qosPicker}>
      {([0, 1, 2] as QoS[]).map(q => (
        <Pressable key={q} style={[s.qosBtn, value === q && s.qosBtnActive]} onPress={() => onChange(q)}>
          <Text style={[s.qosBtnText, value === q && s.qosBtnTextActive]}>QoS {q}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function InputRow({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, right }: {
  label: string; value: string; onChangeText: (v: string) => void;
  placeholder?: string; secureTextEntry?: boolean; keyboardType?: any; right?: React.ReactNode;
}) {
  return (
    <View style={s.inputRow}>
      <Text style={s.inputLabel}>{label}</Text>
      <View style={s.inputWrap}>
        <TextInput
          style={s.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? label}
          placeholderTextColor={Colors.textDim}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {right}
      </View>
    </View>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function MqttScreen() {
  const clientRef = useRef<MqttClient | null>(null);

  // Connection
  const [cfg, setCfg] = useState<MqttConfig>(DEFAULT_CONFIG);
  const [status, setStatus] = useState<Status>('disconnected');
  const [errMsg, setErrMsg] = useState('');
  const [cfgOpen, setCfgOpen] = useState(true);

  // Inner navigation
  const [tab, setTab] = useState<InnerTab>('log');

  // Subscribe
  const [subInput, setSubInput] = useState('test/#');
  const [subQos, setSubQos] = useState<QoS>(0);
  const [subs, setSubs] = useState<Subscription[]>([]);

  // Publish
  const [pubTopic, setPubTopic] = useState('test/topic');
  const [pubPayload, setPubPayload] = useState('{"hello":"world"}');
  const [pubQos, setPubQos] = useState<QoS>(0);
  const [pubRetain, setPubRetain] = useState(false);
  const [pubSending, setPubSending] = useState(false);

  // Log
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [logFilter, setLogFilter] = useState('');

  // Devices
  const [devices, setDevices] = useState<SavedDevice[]>(PRESET_DEVICES);
  const [devName, setDevName] = useState('My Device');

  // ── Persistence ──────────────────────────────────────────────────────────────
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (raw) {
        try {
          const saved: SavedDevice[] = JSON.parse(raw);
          setDevices([...PRESET_DEVICES, ...saved.filter(d => !d.id.startsWith('p'))]);
        } catch {}
      }
    });
  }, []);

  async function saveDevices(list: SavedDevice[]) {
    const custom = list.filter(d => !d.id.startsWith('p'));
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
    setDevices(list);
  }

  // ── Log helpers ───────────────────────────────────────────────────────────────
  const addLog = useCallback((dir: LogDir, topic: string, payload: string, qos?: number, retained?: boolean) => {
    const entry: LogEntry = {
      id: `${Date.now()}_${Math.random()}`, ts: new Date(), dir, topic, payload, qos, retained,
    };
    setEntries(prev => [entry, ...prev].slice(0, 1000));
  }, []);

  // ── Connect / Disconnect ──────────────────────────────────────────────────────
  function handleConnect() {
    setStatus('connecting');
    setErrMsg('');
    addLog('sys', 'System', `Connecting to ${cfg.protocol}://${cfg.host}:${cfg.port}${cfg.path}…`);

    const client = new MqttClient();
    clientRef.current = client;

    client.on('connect', () => {
      setStatus('connected');
      setCfgOpen(false);
      setTab('log');
      addLog('sys', 'System', `Connected · ClientID: ${cfg.clientId}`);
    });

    client.on('error', (err) => {
      setStatus('error');
      setErrMsg(err.message);
      addLog('err', 'Error', err.message);
    });

    client.on('close', (code, reason) => {
      setStatus('disconnected');
      setSubs([]);
      const msg = reason ? `${reason} (${code})` : `Code ${code}`;
      addLog('sys', 'System', `Disconnected: ${msg}`);
    });

    client.on('message', (topic, payload, retained, qos) => {
      addLog('rx', topic, payload, qos, retained);
      setSubs(prev => prev.map(s =>
        s.topic === topic || topic.startsWith(s.topic.replace(/#$/, ''))
          ? { ...s, count: s.count + 1 } : s
      ));
    });

    client.connect({
      host: cfg.host, port: parseInt(cfg.port), path: cfg.path,
      protocol: cfg.protocol, clientId: cfg.clientId,
      username: cfg.username || undefined,
      password: cfg.password || undefined,
      keepalive: parseInt(cfg.keepalive) || 60,
      clean: true,
    });
  }

  function handleDisconnect() {
    clientRef.current?.disconnect();
    clientRef.current = null;
    setStatus('disconnected');
    setSubs([]);
    addLog('sys', 'System', 'Manually disconnected');
  }

  // ── Subscribe ─────────────────────────────────────────────────────────────────
  function handleSubscribe() {
    if (!subInput.trim()) return;
    const topic = subInput.trim();
    if (subs.find(s => s.topic === topic)) {
      Alert.alert('Already subscribed', `Topic "${topic}" is already in the list.`);
      return;
    }
    clientRef.current?.subscribe(topic, subQos);
    setSubs(prev => [...prev, { topic, qos: subQos, count: 0 }]);
    addLog('sys', 'Subscribe', `Subscribed to "${topic}" (QoS ${subQos})`);
  }

  function handleUnsubscribe(topic: string) {
    clientRef.current?.unsubscribe(topic);
    setSubs(prev => prev.filter(s => s.topic !== topic));
    addLog('sys', 'Unsubscribe', `Unsubscribed from "${topic}"`);
  }

  // ── Publish ───────────────────────────────────────────────────────────────────
  async function handlePublish() {
    if (!pubTopic.trim()) return;
    setPubSending(true);
    clientRef.current?.publish(pubTopic.trim(), pubPayload, pubQos, pubRetain);
    addLog('tx', pubTopic.trim(), pubPayload, pubQos);
    await new Promise(r => setTimeout(r, 300));
    setPubSending(false);
  }

  // ── Log export ────────────────────────────────────────────────────────────────
  async function handleExport() {
    const lines = entries.map(e =>
      `[${fmtTs(e.ts)}] [${e.dir.toUpperCase()}] ${e.topic}: ${e.payload}`
    );
    const text = `MQTT Log Export\nGenerated: ${new Date().toISOString()}\n${'─'.repeat(50)}\n${lines.join('\n')}`;
    try {
      await Share.share({ message: text, title: 'MQTT Log' });
    } catch {
      Alert.alert('Export failed');
    }
  }

  // ── Devices ───────────────────────────────────────────────────────────────────
  function handleSaveDevice() {
    if (!devName.trim()) return;
    const device: SavedDevice = {
      id: `d_${Date.now()}`, name: devName.trim(), config: { ...cfg },
    };
    saveDevices([...devices, device]);
    setDevName('My Device');
    Alert.alert('Saved', `Device "${device.name}" saved.`);
  }

  function handleLoadDevice(device: SavedDevice) {
    if (status === 'connected') {
      Alert.alert('Disconnect first', 'Please disconnect before loading a different device.');
      return;
    }
    setCfg({ ...device.config, clientId: `mqttool_${Math.random().toString(16).slice(2, 8)}` });
    setCfgOpen(true);
    setTab('log');
    addLog('sys', 'Device Loaded', `Loaded config: ${device.name}`);
  }

  function handleDeleteDevice(id: string) {
    if (id.startsWith('p')) {
      Alert.alert('Cannot delete presets');
      return;
    }
    Alert.alert('Delete Device', 'Remove this device?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => saveDevices(devices.filter(d => d.id !== id)) },
    ]);
  }

  // ── Filtered log ──────────────────────────────────────────────────────────────
  const filteredEntries = logFilter.trim()
    ? entries.filter(e => e.topic.includes(logFilter) || e.payload.includes(logFilter))
    : entries;

  const isConnected = status === 'connected';

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      {/* ── Screen header ── */}
      <Animated.View entering={FadeInDown.delay(60)} style={s.screenHeader}>
        <View>
          <Text style={s.screenTitle}>MQTT Tester</Text>
          <Text style={s.screenSub}>WebSocket MQTT Client</Text>
        </View>
        <View style={s.statusPill}>
          <View style={[s.statusDot, { backgroundColor: STATUS_COLOR[status] }]} />
          <Text style={[s.statusText, { color: STATUS_COLOR[status] }]}>{STATUS_LABEL[status]}</Text>
        </View>
      </Animated.View>

      {/* ── Config card ── */}
      <Animated.View entering={FadeInDown.delay(120)} style={s.configCard}>
        {/* Config header row */}
        <Pressable style={s.configHeaderRow} onPress={() => setCfgOpen(o => !o)}>
          <View style={s.configHeaderLeft}>
            <IconSymbol name="wifi" size={15} color={STATUS_COLOR[status]} />
            <Text style={s.configBrokerText} numberOfLines={1}>
              {cfg.protocol}://{cfg.host}:{cfg.port}{cfg.path}
            </Text>
          </View>
          <View style={s.configHeaderRight}>
            {isConnected && (
              <Pressable style={s.disconnectBtn} onPress={handleDisconnect}>
                <Text style={s.disconnectBtnText}>Disconnect</Text>
              </Pressable>
            )}
            <IconSymbol
              name="chevron.down"
              size={16}
              color={Colors.textMuted}
              style={{ transform: [{ rotate: cfgOpen ? '180deg' : '0deg' }] }}
            />
          </View>
        </Pressable>

        {/* Expanded config form */}
        {cfgOpen && (
          <Animated.View entering={FadeIn.delay(80)} style={s.configForm}>
            {/* Protocol selector */}
            <View style={s.inputRow}>
              <Text style={s.inputLabel}>Protocol</Text>
              <View style={s.protocolPicker}>
                {(['ws', 'wss'] as const).map(p => (
                  <Pressable
                    key={p}
                    style={[s.protocolBtn, cfg.protocol === p && s.protocolBtnActive]}
                    onPress={() => setCfg(c => ({ ...c, protocol: p }))}>
                    <Text style={[s.protocolBtnText, cfg.protocol === p && s.protocolBtnTextActive]}>
                      {p.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={s.rowInputs}>
              <View style={{ flex: 2 }}>
                <InputRow label="Broker Host" value={cfg.host} onChangeText={v => setCfg(c => ({ ...c, host: v }))} />
              </View>
              <View style={{ flex: 1 }}>
                <InputRow label="Port" value={cfg.port} onChangeText={v => setCfg(c => ({ ...c, port: v }))} keyboardType="numeric" />
              </View>
            </View>

            <InputRow label="Path" value={cfg.path} onChangeText={v => setCfg(c => ({ ...c, path: v }))} placeholder="/mqtt" />
            <InputRow label="Client ID" value={cfg.clientId} onChangeText={v => setCfg(c => ({ ...c, clientId: v }))} />

            <View style={s.rowInputs}>
              <View style={{ flex: 1 }}>
                <InputRow label="Username" value={cfg.username} onChangeText={v => setCfg(c => ({ ...c, username: v }))} />
              </View>
              <View style={{ flex: 1 }}>
                <InputRow label="Password" value={cfg.password} onChangeText={v => setCfg(c => ({ ...c, password: v }))} secureTextEntry />
              </View>
            </View>

            <InputRow label="Keepalive (s)" value={cfg.keepalive} onChangeText={v => setCfg(c => ({ ...c, keepalive: v }))} keyboardType="numeric" />

            {errMsg ? (
              <View style={s.errorBanner}>
                <IconSymbol name="xmark" size={13} color={Colors.danger} />
                <Text style={s.errorBannerText}>{errMsg}</Text>
              </View>
            ) : null}

            <Pressable
              style={[s.connectBtn, status === 'connecting' && { opacity: 0.6 }]}
              disabled={status === 'connecting' || isConnected}
              onPress={handleConnect}>
              <Text style={s.connectBtnText}>
                {status === 'connecting' ? 'Connecting…' : 'Connect'}
              </Text>
            </Pressable>
          </Animated.View>
        )}
      </Animated.View>

      {/* ── Inner tab bar ── */}
      <Animated.View entering={FadeInDown.delay(160)} style={s.innerTabBar}>
        {([
          { id: 'log', icon: 'chart.bar.fill', label: 'Log' },
          { id: 'subscribe', icon: 'arrow.up.right', label: 'Subscribe' },
          { id: 'publish', icon: 'paperplane.fill', label: 'Publish' },
          { id: 'devices', icon: 'person.2.fill', label: 'Devices' },
        ] as { id: InnerTab; icon: any; label: string }[]).map(t => (
          <Pressable
            key={t.id}
            style={[s.innerTabBtn, tab === t.id && s.innerTabBtnActive]}
            onPress={() => setTab(t.id)}>
            <IconSymbol name={t.icon} size={14} color={tab === t.id ? Colors.primary : Colors.textMuted} />
            <Text style={[s.innerTabLabel, tab === t.id && s.innerTabLabelActive]}>{t.label}</Text>
            {t.id === 'log' && entries.length > 0 && (
              <View style={s.tabBadge}>
                <Text style={s.tabBadgeText}>{entries.length > 99 ? '99+' : entries.length}</Text>
              </View>
            )}
            {t.id === 'subscribe' && subs.length > 0 && (
              <View style={[s.tabBadge, { backgroundColor: Colors.success + '33' }]}>
                <Text style={[s.tabBadgeText, { color: Colors.success }]}>{subs.length}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </Animated.View>

      {/* ── Tab content ── */}
      <View style={s.tabContent}>

        {/* ─── LOG TAB ─── */}
        {tab === 'log' && (
          <View style={{ flex: 1 }}>
            {/* Log toolbar */}
            <View style={s.logToolbar}>
              <View style={s.logFilterWrap}>
                <IconSymbol name="sparkles" size={13} color={Colors.textMuted} />
                <TextInput
                  style={s.logFilter}
                  value={logFilter}
                  onChangeText={setLogFilter}
                  placeholder="Filter by topic or payload…"
                  placeholderTextColor={Colors.textDim}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {logFilter ? (
                  <Pressable onPress={() => setLogFilter('')}>
                    <IconSymbol name="xmark" size={13} color={Colors.textMuted} />
                  </Pressable>
                ) : null}
              </View>
              <Pressable style={s.toolbarBtn} onPress={() => setEntries([])}>
                <Text style={s.toolbarBtnText}>Clear</Text>
              </Pressable>
              <Pressable style={[s.toolbarBtn, s.toolbarBtnPrimary]} onPress={handleExport} disabled={entries.length === 0}>
                <IconSymbol name="arrow.up.right" size={12} color={entries.length === 0 ? Colors.textDim : Colors.primary} />
                <Text style={[s.toolbarBtnText, entries.length > 0 && { color: Colors.primary }]}>Export</Text>
              </Pressable>
            </View>

            {filteredEntries.length === 0 ? (
              <View style={s.emptyState}>
                <Text style={s.emptyIcon}>📡</Text>
                <Text style={s.emptyTitle}>No messages yet</Text>
                <Text style={s.emptyBody}>
                  {isConnected ? 'Subscribe to a topic and messages will appear here.' : 'Connect to an MQTT broker to start.'}
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredEntries}
                keyExtractor={e => e.id}
                contentContainerStyle={s.logList}
                showsVerticalScrollIndicator={false}
                renderItem={({ item: e }) => (
                  <View style={[s.logEntry, { borderLeftColor: DIR_COLOR[e.dir] }]}>
                    <View style={s.logEntryHeader}>
                      <Text style={[s.logDirIcon, { color: DIR_COLOR[e.dir] }]}>{DIR_ICON[e.dir]}</Text>
                      <Text style={s.logTs}>{fmtTs(e.ts)}</Text>
                      {e.qos !== undefined && e.dir !== 'sys' && e.dir !== 'err' && (
                        <View style={s.logQosBadge}>
                          <Text style={s.logQosBadgeText}>QoS {e.qos}</Text>
                        </View>
                      )}
                      {e.retained && (
                        <View style={[s.logQosBadge, { borderColor: Colors.amber + '55', backgroundColor: Colors.amber + '15' }]}>
                          <Text style={[s.logQosBadgeText, { color: Colors.amber }]}>RETAINED</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[s.logTopic, { color: DIR_COLOR[e.dir] }]} numberOfLines={1}>{e.topic}</Text>
                    <Text style={s.logPayload} numberOfLines={3}>{e.payload}</Text>
                  </View>
                )}
              />
            )}
          </View>
        )}

        {/* ─── SUBSCRIBE TAB ─── */}
        {tab === 'subscribe' && (
          <ScrollView contentContainerStyle={s.tabPad} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={s.sectionLabel}>Subscribe to Topic</Text>
            <View style={s.card}>
              <TextInput
                style={s.bigInput}
                value={subInput}
                onChangeText={setSubInput}
                placeholder="topic/# or sensor/temperature"
                placeholderTextColor={Colors.textDim}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <QoSPicker value={subQos} onChange={setSubQos} />
              <Pressable
                style={[s.actionBtn, !isConnected && s.actionBtnDisabled]}
                disabled={!isConnected}
                onPress={handleSubscribe}>
                <IconSymbol name="arrow.up.right" size={15} color={isConnected ? '#fff' : Colors.textDim} />
                <Text style={[s.actionBtnText, !isConnected && { color: Colors.textDim }]}>Subscribe</Text>
              </Pressable>
              {!isConnected && <Text style={s.disabledHint}>Connect to a broker first</Text>}
            </View>

            {subs.length > 0 && (
              <>
                <Text style={s.sectionLabel}>Active Subscriptions</Text>
                {subs.map(sub => (
                  <View key={sub.topic} style={s.subItem}>
                    <View style={s.subItemLeft}>
                      <View style={s.subActiveDot} />
                      <View>
                        <Text style={s.subTopicText}>{sub.topic}</Text>
                        <Text style={s.subMeta}>QoS {sub.qos}  ·  {sub.count} msg{sub.count !== 1 ? 's' : ''}</Text>
                      </View>
                    </View>
                    <Pressable style={s.unsubBtn} onPress={() => handleUnsubscribe(sub.topic)}>
                      <Text style={s.unsubBtnText}>Unsub</Text>
                    </Pressable>
                  </View>
                ))}
              </>
            )}
          </ScrollView>
        )}

        {/* ─── PUBLISH TAB ─── */}
        {tab === 'publish' && (
          <ScrollView contentContainerStyle={s.tabPad} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={s.sectionLabel}>Publish Message</Text>
            <View style={s.card}>
              <Text style={s.fieldLabel}>Topic</Text>
              <TextInput
                style={s.bigInput}
                value={pubTopic}
                onChangeText={setPubTopic}
                placeholder="home/sensor/temperature"
                placeholderTextColor={Colors.textDim}
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text style={s.fieldLabel}>Payload</Text>
              <TextInput
                style={[s.bigInput, s.textarea]}
                value={pubPayload}
                onChangeText={setPubPayload}
                placeholder='{"value": 25.6}'
                placeholderTextColor={Colors.textDim}
                multiline
                autoCapitalize="none"
                autoCorrect={false}
                textAlignVertical="top"
              />

              <View style={s.pubOptions}>
                <View style={{ flex: 1 }}>
                  <Text style={s.fieldLabel}>QoS</Text>
                  <QoSPicker value={pubQos} onChange={setPubQos} />
                </View>
                <View style={s.retainToggle}>
                  <Text style={s.fieldLabel}>Retain</Text>
                  <Switch
                    value={pubRetain}
                    onValueChange={setPubRetain}
                    trackColor={{ false: Colors.surface, true: Colors.primary + '60' }}
                    thumbColor={pubRetain ? Colors.primary : Colors.textDim}
                  />
                </View>
              </View>

              <Pressable
                style={[s.actionBtn, s.actionBtnPublish, (!isConnected || pubSending) && s.actionBtnDisabled]}
                disabled={!isConnected || pubSending}
                onPress={handlePublish}>
                <IconSymbol name="paperplane.fill" size={15} color={isConnected && !pubSending ? '#fff' : Colors.textDim} />
                <Text style={[s.actionBtnText, (!isConnected || pubSending) && { color: Colors.textDim }]}>
                  {pubSending ? 'Sending…' : 'Publish'}
                </Text>
              </Pressable>
              {!isConnected && <Text style={s.disabledHint}>Connect to a broker first</Text>}
            </View>
          </ScrollView>
        )}

        {/* ─── DEVICES TAB ─── */}
        {tab === 'devices' && (
          <ScrollView contentContainerStyle={s.tabPad} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Save current config */}
            <Text style={s.sectionLabel}>Save Current Config</Text>
            <View style={s.card}>
              <TextInput
                style={s.bigInput}
                value={devName}
                onChangeText={setDevName}
                placeholder="Device name"
                placeholderTextColor={Colors.textDim}
                autoCorrect={false}
              />
              <Text style={s.deviceConfigPreview}>
                {cfg.protocol}://{cfg.host}:{cfg.port}{cfg.path}
              </Text>
              <Pressable style={s.actionBtn} onPress={handleSaveDevice}>
                <IconSymbol name="checkmark.circle.fill" size={15} color="#fff" />
                <Text style={s.actionBtnText}>Save Device</Text>
              </Pressable>
            </View>

            {/* Saved devices list */}
            <Text style={s.sectionLabel}>Saved Devices</Text>
            {devices.map(dev => (
              <Animated.View key={dev.id} entering={FadeInUp.delay(60)} style={s.deviceCard}>
                <Pressable style={s.deviceCardBody} onPress={() => handleLoadDevice(dev)}>
                  <View style={[s.deviceIcon, dev.id.startsWith('p') && s.deviceIconPreset]}>
                    <IconSymbol name="wifi" size={14} color={dev.id.startsWith('p') ? Colors.primary : Colors.amber} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.deviceName}>{dev.name}</Text>
                    <Text style={s.deviceHost} numberOfLines={1}>
                      {dev.config.protocol}://{dev.config.host}:{dev.config.port}{dev.config.path}
                    </Text>
                  </View>
                  {!dev.id.startsWith('p') && (
                    <Pressable style={s.deviceDelete} onPress={() => handleDeleteDevice(dev.id)}>
                      <IconSymbol name="xmark" size={13} color={Colors.danger} />
                    </Pressable>
                  )}
                </Pressable>
              </Animated.View>
            ))}

            {/* Tips */}
            <View style={s.tipsCard}>
              <Text style={s.tipsTitle}>💡 Public Test Brokers</Text>
              <Text style={s.tipsBody}>
                The preset brokers above are free public MQTT brokers. Anyone can subscribe and publish to any topic — do not send sensitive data.
                {'\n\n'}For WebSocket connections, use port 8000 (HiveMQ), 8083 (EMQX), or 8080 (Mosquitto).
                {'\n\n'}Use <Text style={s.tipsCode}>wss://</Text> and the corresponding TLS port for encrypted connections.
              </Text>
            </View>
          </ScrollView>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },

  // Screen header
  screenHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 68, paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm,
  },
  screenTitle: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  screenSub: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder, paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.full },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },

  // Config card
  configCard: { marginHorizontal: Spacing.md, marginBottom: 8, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: Radius.lg, overflow: 'hidden' },
  configHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12 },
  configHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, marginRight: 8 },
  configBrokerText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, flex: 1 },
  configHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  disconnectBtn: { backgroundColor: Colors.danger + '20', borderWidth: 1, borderColor: Colors.danger + '50', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  disconnectBtnText: { fontSize: 11, fontWeight: '700', color: Colors.danger },

  configForm: { paddingHorizontal: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: Colors.cardBorder },

  // Row inputs
  rowInputs: { flexDirection: 'row', gap: 8 },
  inputRow: { marginTop: 10 },
  inputLabel: { fontSize: 10, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 5 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: Radius.md, overflow: 'hidden' },
  input: { flex: 1, paddingHorizontal: 10, paddingVertical: 9, fontSize: 13, color: Colors.textPrimary, fontFamily: 'Inter_400Regular' },

  // Protocol picker
  protocolPicker: { flexDirection: 'row', gap: 6, paddingVertical: 2 },
  protocolBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.cardBorder, backgroundColor: Colors.surface },
  protocolBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  protocolBtnText: { fontSize: 12, fontWeight: '700', color: Colors.textMuted },
  protocolBtnTextActive: { color: '#fff' },

  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: Colors.danger + '18', borderWidth: 1, borderColor: Colors.danger + '40', borderRadius: Radius.sm, padding: 10, marginTop: 10 },
  errorBannerText: { fontSize: 12, color: Colors.danger, flex: 1, lineHeight: 17 },

  connectBtn: { backgroundColor: Colors.primary, borderRadius: Radius.lg, paddingVertical: 13, alignItems: 'center', marginTop: 12 },
  connectBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  // Inner tab bar
  innerTabBar: { flexDirection: 'row', backgroundColor: Colors.surface, marginHorizontal: Spacing.md, borderRadius: Radius.lg, padding: 3, marginBottom: 8, borderWidth: 1, borderColor: Colors.cardBorder },
  innerTabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: Radius.md },
  innerTabBtnActive: { backgroundColor: Colors.card },
  innerTabLabel: { fontSize: 11, fontWeight: '600', color: Colors.textMuted },
  innerTabLabelActive: { color: Colors.textPrimary },
  tabBadge: { backgroundColor: Colors.primary + '30', paddingHorizontal: 4, paddingVertical: 1, borderRadius: Radius.full, minWidth: 16, alignItems: 'center' },
  tabBadgeText: { fontSize: 9, fontWeight: '800', color: Colors.primary },

  // Tab content area
  tabContent: { flex: 1 },
  tabPad: { padding: Spacing.md, paddingBottom: 40 },

  // Log
  logToolbar: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingBottom: 8 },
  logFilterWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 7 },
  logFilter: { flex: 1, fontSize: 12, color: Colors.textPrimary, fontFamily: 'Inter_400Regular' },
  toolbarBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder, paddingHorizontal: 10, paddingVertical: 7, borderRadius: Radius.md },
  toolbarBtnPrimary: { borderColor: Colors.primary + '45' },
  toolbarBtnText: { fontSize: 11, fontWeight: '600', color: Colors.textMuted },
  logList: { paddingHorizontal: Spacing.md, paddingBottom: 32 },
  logEntry: { borderLeftWidth: 3, backgroundColor: Colors.card, borderRadius: Radius.md, padding: 10, marginBottom: 6 },
  logEntryHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  logDirIcon: { fontSize: 14, fontWeight: '800', width: 16, textAlign: 'center' },
  logTs: { fontSize: 10, color: Colors.textDim, fontFamily: 'Inter_400Regular', flex: 1 },
  logQosBadge: { borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: Radius.full, paddingHorizontal: 5, paddingVertical: 1 },
  logQosBadgeText: { fontSize: 9, fontWeight: '700', color: Colors.textMuted },
  logTopic: { fontSize: 12, fontWeight: '700', marginBottom: 3 },
  logPayload: { fontSize: 12, color: Colors.textSecondary, lineHeight: 17, fontFamily: 'Inter_400Regular' },

  // Empty state
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60, paddingHorizontal: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  emptyBody: { fontSize: 13, color: Colors.textMuted, textAlign: 'center', lineHeight: 20 },

  // Cards and sections
  sectionLabel: { fontSize: 10, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginTop: 4 },
  card: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: 16 },
  fieldLabel: { fontSize: 10, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6, marginTop: 10 },

  bigInput: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: Radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: Colors.textPrimary, fontFamily: 'Inter_400Regular' },
  textarea: { height: 96, marginBottom: 4 },

  // QoS picker
  qosPicker: { flexDirection: 'row', gap: 6, marginTop: 10 },
  qosBtn: { flex: 1, paddingVertical: 8, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.cardBorder, backgroundColor: Colors.surface, alignItems: 'center' },
  qosBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  qosBtnText: { fontSize: 12, fontWeight: '600', color: Colors.textMuted },
  qosBtnTextActive: { color: '#fff' },

  // Action button
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: Colors.primary, borderRadius: Radius.lg, paddingVertical: 12, marginTop: 12 },
  actionBtnPublish: { backgroundColor: Colors.cyan },
  actionBtnDisabled: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder },
  actionBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  disabledHint: { fontSize: 11, color: Colors.textDim, textAlign: 'center', marginTop: 8 },

  // Publish options
  pubOptions: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 4 },
  retainToggle: { alignItems: 'center', gap: 4, paddingBottom: 10 },

  // Subscribe list
  subItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: Radius.md, padding: 12, marginBottom: 8 },
  subItemLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  subActiveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  subTopicText: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, fontFamily: 'Inter_600SemiBold' },
  subMeta: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  unsubBtn: { backgroundColor: Colors.danger + '18', borderWidth: 1, borderColor: Colors.danger + '45', paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.full },
  unsubBtnText: { fontSize: 11, fontWeight: '700', color: Colors.danger },

  // Devices
  deviceCard: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: Radius.lg, marginBottom: 8, overflow: 'hidden' },
  deviceCardBody: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 12 },
  deviceIcon: { width: 36, height: 36, borderRadius: Radius.md, backgroundColor: Colors.amber + '18', alignItems: 'center', justifyContent: 'center' },
  deviceIconPreset: { backgroundColor: Colors.primary + '18' },
  deviceName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  deviceHost: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  deviceDelete: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.danger + '15', alignItems: 'center', justifyContent: 'center' },
  deviceConfigPreview: { fontSize: 11, color: Colors.textDim, marginBottom: 4, fontFamily: 'Inter_400Regular' },

  // Tips card
  tipsCard: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: Radius.lg, padding: Spacing.md, marginTop: 8 },
  tipsTitle: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  tipsBody: { fontSize: 12, color: Colors.textMuted, lineHeight: 19 },
  tipsCode: { fontFamily: 'Inter_400Regular', color: Colors.primaryLight },
// eslint-disable-next-line @typescript-eslint/no-explicit-any
}) as any;
