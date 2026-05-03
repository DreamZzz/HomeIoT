/**
 * PC Web device discovery service.
 *
 * Uses Web Bluetooth API (Chrome/Edge) for BLE scanning.
 * Falls back to backend API proxy for device listing.
 */

const HOMEIOT_SERVICE_UUID = '0000XXXX-0000-1000-8000-00805F9B34FB';

export async function isWebBleSupported(): Promise<boolean> {
  return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
}

export async function scanBleDevices(): Promise<any[]> {
  if (!(await isWebBleSupported())) {
    throw new Error('Web Bluetooth is not supported in this browser. Please use Chrome or Edge.');
  }

  try {
    const device = await (navigator as any).bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [HOMEIOT_SERVICE_UUID],
    });

    return [{
      id: device.id,
      name: device.name || 'Unknown Device',
      type: 'BLE',
      connectionType: 'BLE',
      gatt: device.gatt,
    }];
  } catch (err: any) {
    if (err.name === 'NotFoundError') {
      return [];
    }
    throw err;
  }
}

export async function scanWiFiDevices(): Promise<any[]> {
  // PC Web cannot directly scan mDNS/SSDP since browsers don't expose raw UDP.
  // Instead, call the backend API which can perform server-side network scanning.
  try {
    const response = await fetch('/api/v1/devices/nearby');
    const data = await response.json();
    return data.devices || [];
  } catch {
    return [];
  }
}

export async function discoverAllDevices(): Promise<{ ble: any[]; wifi: any[]; all: any[] }> {
  const [bleResult, wifiResult] = await Promise.allSettled([
    scanBleDevices().catch(() => []),
    scanWiFiDevices().catch(() => []),
  ]);

  const ble = bleResult.status === 'fulfilled' ? bleResult.value : [];
  const wifi = wifiResult.status === 'fulfilled' ? wifiResult.value : [];

  return { ble, wifi, all: [...ble, ...wifi] };
}
