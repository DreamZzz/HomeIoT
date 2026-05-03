/**
 * WiFi / mDNS (Bonjour) device discovery for Mobile.
 *
 * Uses react-native-zeroconf for mDNS/Bonjour service discovery.
 * Scans for homeIoT devices advertising _homeiot._tcp.local. services.
 *
 * Install dependency: npm install react-native-zeroconf
 */

let Zeroconf = null;

function getZeroconf() {
  if (!Zeroconf) {
    try {
      const ZC = require('react-native-zeroconf').default;
      Zeroconf = new ZC();
    } catch (e) {
      console.warn('react-native-zeroconf not available, mDNS scanning disabled');
      return null;
    }
  }
  return Zeroconf;
}

/**
 * Service type for homeIoT devices on the local network
 */
const HOMEIOT_SERVICE_TYPE = '_homeiot._tcp.local.';

/**
 * Scan for homeIoT devices on the local WiFi network using mDNS/Bonjour
 * @param {number} timeoutMs - Scan timeout in milliseconds
 * @returns {Promise<Array>} List of discovered devices
 */
export function scanWiFiDevices(timeoutMs = 8000) {
  const zeroconf = getZeroconf();
  if (!zeroconf) {
    return Promise.resolve([]);
  }

  const devices = [];

  return new Promise((resolve) => {
    const onFound = (service) => {
      const device = parseService(service);
      if (device && !devices.find((d) => d.ip === device.ip)) {
        devices.push(device);
      }
    };

    const onResolved = (service) => {
      const existing = devices.find((d) => d.name === service.name);
      if (existing) {
        existing.ip = service.host;
        existing.port = service.port;
        existing.txt = service.txt || {};
      }
    };

    zeroconf.on('found', onFound);
    zeroconf.on('resolved', onResolved);

    zeroconf.scan('http', 'tcp', 'local.');
    // Also scan for homeIoT custom service
    try { zeroconf.scan('homeiot', 'tcp', 'local.'); } catch {}

    setTimeout(() => {
      try { zeroconf.stop(); } catch {}
      zeroconf.removeListener('found', onFound);
      zeroconf.removeListener('resolved', onResolved);
      resolve(devices);
    }, timeoutMs);
  });
}

function parseService(service) {
  if (!service || !service.name) return null;

  // Check if device name matches homeIoT pattern
  if (!service.name.toLowerCase().includes('homeiot') &&
      !service.name.toLowerCase().includes('hi-')) {
    return null;
  }

  return {
    id: service.name.replace(/\./g, '-'),
    name: service.name,
    ip: service.host || null,
    port: service.port || null,
    type: 'WiFi',
    connectionType: 'WIFI',
    txt: service.txt || {},
  };
}

/**
 * SSDP (Simple Service Discovery Protocol) scan
 * Uses UPnP discovery to find smart devices on the network
 */
export async function ssdpScan(timeoutMs = 5000) {
  // SSDP would require raw UDP socket access, which is not available
  // in React Native without native modules. This is a placeholder
  // that can be implemented via a native bridge if needed.
  console.log('SSDP scan: requires native UDP socket module');
  return [];
}

/**
 * Combined device discovery: BLE + WiFi + mDNS
 * @returns {Promise<{ble: Array, wifi: Array}>}
 */
export async function discoverAllDevices() {
  const [bleDevices, wifiDevices] = await Promise.allSettled([
    // Dynamic import so BLE module doesn't crash when unavailable
    import('./BleScanner').then((m) => m.scanBleDevices(8000)).catch(() => []),
    scanWiFiDevices(8000),
  ]);

  return {
    ble: bleDevices.status === 'fulfilled' ? bleDevices.value : [],
    wifi: wifiDevices.status === 'fulfilled' ? wifiDevices.value : [],
    all: [
      ...(bleDevices.status === 'fulfilled' ? bleDevices.value : []),
      ...(wifiDevices.status === 'fulfilled' ? wifiDevices.value : []),
    ],
  };
}
