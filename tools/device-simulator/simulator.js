#!/usr/bin/env node

/**
 * HomeIoT Multi-Device Simulator
 *
 * Simulates various smart home devices. Each device type has unique
 * properties and behaviors. Connects to MQTT, responds to commands,
 * and reports state like real hardware would.
 *
 * Usage:
 *   node simulator.js              # auto-start all devices from backend
 *   node simulator.js TV 4         # simulate specific device
 *   node simulator.js list         # list supported device types
 */

const mqtt = require('mqtt');
const http = require('http');

const BROKER_URL = process.env.MQTT_BROKER || 'mqtt://localhost:1883';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';

// Device type definitions
const DEVICE_TYPES = {
  CEILING_LIGHT: {
    props: { switch: 'on', brightness: 80, color_temp: 4000 },
    commands: {
      switch: (s, v) => { s.switch = v; return `💡 灯 ${v === 'on' ? '开 ✨' : '关 🌑'}`; },
      brightness: (s, v) => { s.brightness = parseInt(v); return `🔆 亮度 ${v}%`; },
      color_temp: (s, v) => {
        s.color_temp = parseInt(v);
        const t = v > 4000 ? '❄️冷光' : v > 3000 ? '☀️自然光' : '🔥暖光';
        return `🌈 色温 ${v}K ${t}`;
      },
    },
  },
  LIGHT: {
    props: { switch: 'on', brightness: 60, color_temp: 3500 },
    commands: {
      switch: (s, v) => { s.switch = v; return `💡 ${v === 'on' ? '开' : '关'}`; },
      brightness: (s, v) => { s.brightness = parseInt(v); return `🔆 亮度 ${v}%`; },
    },
  },
  TV: {
    props: { switch: 'off', volume: 30, channel: 'HDMI-1', input: 'HDMI-1' },
    commands: {
      switch: (s, v) => { s.switch = v; return v === 'on' ? '📺 电视已开启' : '📺 电视已关闭'; },
      volume: (s, v) => { s.volume = parseInt(v); return `🔊 音量 ${v}`; },
      channel: (s, v) => { s.channel = v; return `📡 切换到 ${v}`; },
      input: (s, v) => { s.input = v; return `🔌 输入源: ${v}`; },
    },
  },
  AC: {
    props: { switch: 'off', temperature: 26, mode: 'cool', fan_speed: 'auto' },
    commands: {
      switch: (s, v) => { s.switch = v; return v === 'on' ? '❄️ 空调已开' : '❄️ 空调已关'; },
      temperature: (s, v) => { s.temperature = parseInt(v); return `🌡️ 温度 ${v}°C`; },
      mode: (s, v) => {
        s.mode = v;
        const modes = { cool: '❄️制冷', heat: '🔥制热', fan: '💨送风', dry: '💧除湿', auto: '🔄自动' };
        return `🔄 模式: ${modes[v] || v}`;
      },
      fan_speed: (s, v) => { s.fan_speed = v; return `💨 风速 ${v}`; },
    },
  },
  ROBOT_VACUUM: {
    props: { switch: 'off', mode: 'auto', battery: 95 },
    commands: {
      switch: (s, v) => {
        s.switch = v;
        return v === 'on' ? '🤖 开始清扫！嗡嗡嗡...' : '🤖 已回充';
      },
      mode: (s, v) => {
        s.mode = v;
        const modes = { auto: '🏠全屋清扫', spot: '🎯定点清扫', edge: '🧹沿边清扫', dock: '🔋回充' };
        return `🤖 模式: ${modes[v] || v}`;
      },
    },
  },
  CURTAIN: {
    props: { position: 50 },
    commands: {
      position: (s, v) => {
        s.position = parseInt(v);
        const pos = v == 0 ? '🪟 窗帘已关闭' : v == 100 ? '🪟 窗帘已完全打开' : `🪟 窗帘 ${v}%`;
        return pos;
      },
    },
  },
  FAN: {
    props: { switch: 'off', speed: 1, mode: 'normal' },
    commands: {
      switch: (s, v) => { s.switch = v; return v === 'on' ? '🌀 风扇转起来了' : '🌀 风扇停了'; },
      speed: (s, v) => { s.speed = parseInt(v); return `🌀 风速 ${v} 档`; },
      mode: (s, v) => {
        s.mode = v;
        const modes = { normal: '🌬️正常', natural: '🍃自然风', sleep: '😴睡眠风' };
        return `🌀 模式: ${modes[v] || v}`;
      },
    },
  },
  AIR_PURIFIER: {
    props: { switch: 'off', mode: 'auto', filter_life: 85 },
    commands: {
      switch: (s, v) => { s.switch = v; return v === 'on' ? '🌬️ 净化器启动' : '🌬️ 净化器关闭'; },
      mode: (s, v) => {
        s.mode = v;
        const modes = { auto: '🔄自动', sleep: '😴睡眠', turbo: '🚀强力' };
        return `🌬️ 模式: ${modes[v] || v}`;
      },
    },
  },
  SWITCH: { props: { switch: 'off' }, commands: { switch: (s, v) => { s.switch = v; return `🔌 ${v === 'on' ? '开' : '关'}`; } } },
  OUTLET: { props: { switch: 'off', power: 0 }, commands: { switch: (s, v) => { s.switch = v; return `🔋 ${v === 'on' ? '通电' : '断电'}`; } } },
};

// ===== Device Simulator Class =====

class DeviceSimulator {
  constructor(id, name, categoryType) {
    this.id = id;
    this.name = name;
    this.type = categoryType;
    this.def = DEVICE_TYPES[categoryType] || DEVICE_TYPES.SWITCH;
    this.state = { ...this.def.props };
    this.client = null;
  }

  start() {
    const clientId = `sim-${this.type}-${this.id}`;
    this.client = mqtt.connect(BROKER_URL, { clientId, clean: true, reconnectPeriod: 3000 });

    this.client.on('connect', () => {
      const cmdTopic = `homeiot/${this.id}/command`;
      this.client.subscribe(cmdTopic, { qos: 1 }, (err) => {
        if (!err) console.log(`  ✅ ${this.name} 已连接 → ${cmdTopic}`);
      });
      this.reportState();
    });

    this.client.on('message', (topic, msg) => {
      try {
        const cmd = JSON.parse(msg.toString());
        this.executeCommand(cmd);
      } catch (e) { /* ignore malformed */ }
    });

    this.client.on('error', (e) => console.error(`  ❌ ${this.name}: ${e.message}`));

    // Heartbeat every 60s
    setInterval(() => {
      if (this.client.connected) {
        // Simulate battery drain for vacuum
        if (this.type === 'ROBOT_VACUUM' && this.state.switch === 'on') {
          this.state.battery = Math.max(0, this.state.battery - 1);
        }
        this.reportState();
      }
    }, 60000);

    return this;
  }

  executeCommand(cmd) {
    const handler = this.def.commands[cmd.propertyKey];
    if (handler) {
      const result = handler(this.state, cmd.value);
      console.log(`  [${this.name}] ${result}`);
      this.reportState();
    }
  }

  reportState() {
    const msg = JSON.stringify({
      msgId: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      properties: { ...this.state },
    });
    this.client.publish(`homeiot/${this.id}/state/report`, msg, { qos: 1 });
  }

  stop() {
    if (this.client) this.client.end();
  }
}

// ===== Fetch devices from backend =====

function fetchDevices(callback) {
  // Quick login
  const loginData = JSON.stringify({});
  const req = http.request(`${BACKEND_URL}/api/v1/auth/demo-login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
  }, (res) => {
    let body = '';
    res.on('data', (c) => body += c);
    res.on('end', () => {
      try {
        const token = JSON.parse(body).token;
        http.get(`${BACKEND_URL}/api/v1/devices`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }, (res2) => {
          let body2 = '';
          res2.on('data', (c) => body2 += c);
          res2.on('end', () => {
            try { callback(null, JSON.parse(body2)); } catch (e) { callback(e); }
          });
        });
      } catch (e) { callback(e); }
    });
  });
  req.write(loginData);
  req.end();
}

// ===== Main =====

const targetId = process.argv[2];
const targetName = process.argv[3];

if (targetId === 'list') {
  console.log('Supported device types:');
  Object.entries(DEVICE_TYPES).forEach(([k, v]) => {
    const props = Object.entries(v.props).map(([pk, pv]) => `${pk}=${pv}`).join(', ');
    console.log(`  ${k}: ${props}`);
  });
  process.exit(0);
}

if (targetId && targetName) {
  // Simulate a single specific device
  const sims = [new DeviceSimulator(targetId, targetName, process.argv[4] || 'SWITCH').start()];
  console.log(`\n🚀 Simulating: ${targetName} (ID=${targetId})\n`);
  process.on('SIGINT', () => { sims.forEach((s) => s.stop()); process.exit(0); });
} else {
  // Fetch all devices from backend and simulate each
  console.log('📡 Fetching devices from backend...\n');
  fetchDevices((err, devices) => {
    if (err) {
      console.error('❌ Failed to fetch devices:', err.message);
      console.error('   Make sure backend is running on', BACKEND_URL);
      process.exit(1);
    }

    console.log('╔══════════════════════════════════════╗');
    console.log('║  HomeIoT Multi-Device Simulator     ║');
    console.log('╚══════════════════════════════════════╝');
    console.log(`  MQTT: ${BROKER_URL}`);
    console.log(`  Devices found: ${devices.length}\n`);

    const simulators = [];
    devices.forEach((d) => {
      if (DEVICE_TYPES[d.categoryType]) {
        simulators.push(new DeviceSimulator(d.id, d.name, d.categoryType).start());
      } else {
        console.log(`  ⏭️  ${d.name} (${d.categoryType}) - unsupported, skipping`);
      }
    });

    console.log(`\n🚀 ${simulators.length} device(s) simulating. Press Ctrl+C to stop.\n`);
    console.log('──────────────────────────────────────');

    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down...');
      simulators.forEach((s) => s.stop());
      process.exit(0);
    });
  });
}
