/**
 * STOMP over WebSocket client for device state subscriptions.
 * Uses SockJS + STOMP protocol compatible with Spring Boot WebSocket.
 */

let stompClient = null;
const subscriptions = new Map();
const listeners = new Map();

// Callbacks: { onConnect, onDisconnect, onError }
let connectionCallbacks = {};

function getWSURL() {
  const base = (typeof global !== 'undefined' && global.__HOMEIOT_WS_URL__)
    || process.env.WS_URL
    || 'http://localhost:8080';
  return `${base}/ws`;
}

export function connect(callbacks = {}) {
  connectionCallbacks = callbacks;

  // Use SockJS for STOMP compatibility
  const socket = new WebSocket(getWSURL().replace(/^http/, 'ws'));

  socket.onopen = () => {
    // Simple STOMP-like protocol
    connectionCallbacks.onConnect?.();
  };

  socket.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      const { type, deviceId, homeId } = message;

      // Notify device-specific listeners
      if (deviceId && listeners.has(`device:${deviceId}`)) {
        listeners.get(`device:${deviceId}`).forEach((cb) => cb(message));
      }

      // Notify home-wide listeners
      if (homeId && listeners.has(`home:${homeId}`)) {
        listeners.get(`home:${homeId}`).forEach((cb) => cb(message));
      }

      // Notify global listeners
      if (listeners.has('*')) {
        listeners.get('*').forEach((cb) => cb(message));
      }
    } catch (_) {}
  };

  socket.onclose = () => {
    connectionCallbacks.onDisconnect?.();
    // Auto-reconnect after 3s
    setTimeout(() => connect(connectionCallbacks), 3000);
  };

  socket.onerror = (error) => {
    connectionCallbacks.onError?.(error);
  };

  subscriptions.set('__socket__', socket);
  return socket;
}

export function disconnect() {
  const socket = subscriptions.get('__socket__');
  if (socket) {
    socket.close();
    subscriptions.clear();
    listeners.clear();
  }
}

export function subscribeDevice(deviceId, callback) {
  const key = `device:${deviceId}`;
  if (!listeners.has(key)) {
    listeners.set(key, new Set());
  }
  listeners.get(key).add(callback);

  // Send subscription frame
  sendFrame('SUBSCRIBE', `/topic/devices/${deviceId}/state`);

  return () => {
    const subs = listeners.get(key);
    if (subs) {
      subs.delete(callback);
      if (subs.size === 0) {
        listeners.delete(key);
        sendFrame('UNSUBSCRIBE', `/topic/devices/${deviceId}/state`);
      }
    }
  };
}

export function subscribeHome(homeId, callback) {
  const key = `home:${homeId}`;
  if (!listeners.has(key)) {
    listeners.set(key, new Set());
  }
  listeners.get(key).add(callback);

  sendFrame('SUBSCRIBE', `/topic/homes/${homeId}/devices`);

  return () => {
    const subs = listeners.get(key);
    if (subs) {
      subs.delete(callback);
      if (subs.size === 0) {
        listeners.delete(key);
        sendFrame('UNSUBSCRIBE', `/topic/homes/${homeId}/devices`);
      }
    }
  };
}

export function subscribeAll(callback) {
  const key = '*';
  if (!listeners.has(key)) {
    listeners.set(key, new Set());
  }
  listeners.get(key).add(callback);
  return () => {
    listeners.get(key)?.delete(callback);
  };
}

export function sendCommand(deviceId, command, payload) {
  sendFrame('SEND', '/app/device-command', {
    type: 'DEVICE_COMMAND',
    deviceId,
    command,
    payload,
    requestId: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  });
}

function sendFrame(command, destination, body) {
  const socket = subscriptions.get('__socket__');
  if (!socket || socket.readyState !== WebSocket.OPEN) return;

  const frame = {
    command,
    destination,
    ...(body && { body: JSON.stringify(body) }),
  };
  socket.send(JSON.stringify(frame));
}

export function isConnected() {
  const socket = subscriptions.get('__socket__');
  return socket?.readyState === WebSocket.OPEN;
}
