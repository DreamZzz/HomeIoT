/**
 * BLE (Bluetooth Low Energy) device scanner for Mobile.
 *
 * Uses react-native-ble-plx for BLE scanning.
 * Service UUID is used to filter homeIoT-compatible devices.
 *
 * Install dependency: npm install react-native-ble-plx
 */

// HomeIoT BLE Service UUID for device identification
const HOMEIOT_SERVICE_UUID = '0000XXXX-0000-1000-8000-00805F9B34FB';

// Known manufacturer IDs in advertisement data
const HOMEIOT_MANUFACTURER_ID = 0xFFFF;

let BleManager = null;

async function getBleManager() {
  if (!BleManager) {
    try {
      const blePlx = require('react-native-ble-plx');
      BleManager = new blePlx.BleManager();
    } catch (e) {
      console.warn('react-native-ble-plx not available, BLE scanning disabled');
      return null;
    }
  }
  return BleManager;
}

/**
 * Check if BLE is available on this device
 */
export async function isBleAvailable() {
  try {
    const manager = await getBleManager();
    if (!manager) return false;
    const state = await manager.state();
    return state === 'PoweredOn';
  } catch {
    return false;
  }
}

/**
 * Scan for nearby homeIoT BLE devices
 * @param {number} durationMs - Scan duration in milliseconds (default 10s)
 * @returns {Promise<Array>} List of discovered devices
 */
export async function scanBleDevices(durationMs = 10000) {
  const manager = await getBleManager();
  if (!manager) {
    console.warn('BLE Manager not available');
    return [];
  }

  const devices = [];

  return new Promise((resolve) => {
    manager.startDeviceScan(
      null,
      { allowDuplicates: false },
      (error, device) => {
        if (error) {
          console.error('BLE scan error:', error);
          return;
        }

        if (isHomeIoTDevice(device)) {
          devices.push(parseBleDevice(device));
        }
      },
    );

    setTimeout(() => {
      manager.stopDeviceScan();
      resolve(devices);
    }, durationMs);
  });
}

/**
 * Check if a BLE device is a homeIoT device
 */
function isHomeIoTDevice(device) {
  // Check by device name prefix
  if (device.localName && device.localName.startsWith('HI-')) {
    return true;
  }

  // Check by manufacturer data
  if (device.manufacturerData) {
    const manufacturerId = parseInt(device.manufacturerData.substring(0, 4), 16);
    if (manufacturerId === HOMEIOT_MANUFACTURER_ID) {
      return true;
    }
  }

  // Check by service UUIDs
  if (device.serviceUUIDs && device.serviceUUIDs.includes(HOMEIOT_SERVICE_UUID)) {
    return true;
  }

  return false;
}

/**
 * Parse raw BLE device into structured object
 */
function parseBleDevice(device) {
  return {
    id: device.id,
    name: device.localName || device.name || '未知蓝牙设备',
    macAddress: device.id,
    rssi: device.rssi,
    type: 'BLE',
    connectionType: 'BLE',
    manufacturerData: device.manufacturerData,
    isConnectable: device.isConnectable ?? true,
  };
}

/**
 * Connect to a BLE device and read its identification characteristics
 */
export async function connectAndReadDevice(deviceId) {
  const manager = await getBleManager();
  if (!manager) return null;

  try {
    const device = await manager.connectToDevice(deviceId);
    await device.discoverAllServicesAndCharacteristics();

    // Read device info characteristics
    const services = await device.services();
    const deviceInfo = {
      deviceId: device.id,
      name: device.name,
      model: null,
      serialNumber: null,
      firmwareVersion: null,
      macAddress: device.id,
    };

    for (const service of services) {
      const characteristics = await service.characteristics();
      for (const char of characteristics) {
        try {
          const value = await char.read();
          // Parse based on characteristic UUID
          switch (char.uuid) {
            case '2A24': deviceInfo.model = value; break;
            case '2A25': deviceInfo.serialNumber = value; break;
            case '2A26': deviceInfo.firmwareVersion = value; break;
          }
        } catch {}
      }
    }

    return deviceInfo;
  } catch (error) {
    console.error('Failed to connect to BLE device:', error);
    return null;
  }
}

/**
 * Cleanup BLE manager
 */
export function destroyBleManager() {
  if (BleManager) {
    BleManager.destroy();
    BleManager = null;
  }
}
