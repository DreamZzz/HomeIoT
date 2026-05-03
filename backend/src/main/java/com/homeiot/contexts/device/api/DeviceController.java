package com.homeiot.contexts.device.api;

import com.homeiot.contexts.device.api.dto.*;
import com.homeiot.contexts.device.application.DeviceService;
import com.homeiot.contexts.device.domain.DeviceProperty;
import com.homeiot.contexts.device.domain.DeviceStateLog;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/devices")
@RequiredArgsConstructor
public class DeviceController {

    private final DeviceService deviceService;

    @GetMapping
    public ResponseEntity<List<DeviceDTO>> listDevices(
            @RequestParam(required = false) Long homeId,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String status) {
        Long queryHomeId = homeId != null ? homeId : 1L; // Default to first home
        return ResponseEntity.ok(deviceService.listDevices(queryHomeId, roomId, categoryId, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DeviceDTO> getDevice(@PathVariable Long id) {
        return ResponseEntity.ok(deviceService.getDevice(id));
    }

    @PostMapping
    public ResponseEntity<DeviceDTO> registerDevice(@RequestBody DeviceRegisterRequest request) {
        return ResponseEntity.ok(deviceService.registerDevice(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DeviceDTO> updateDevice(@PathVariable Long id, @RequestBody DeviceRegisterRequest request) {
        return ResponseEntity.ok(deviceService.updateDevice(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteDevice(@PathVariable Long id) {
        deviceService.deleteDevice(id);
        return ResponseEntity.ok(Map.of("message", "设备已删除"));
    }

    @PostMapping("/{id}/command")
    public ResponseEntity<Map<String, String>> sendCommand(@PathVariable Long id, @RequestBody DeviceCommandRequest request) {
        deviceService.sendCommand(id, request);
        return ResponseEntity.ok(Map.of("message", "命令已发送"));
    }

    @GetMapping("/{id}/state")
    public ResponseEntity<List<DeviceProperty>> getDeviceState(@PathVariable Long id) {
        return ResponseEntity.ok(deviceService.getDeviceState(id));
    }

    @GetMapping("/{id}/logs")
    public ResponseEntity<Page<DeviceStateLog>> getDeviceLogs(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(deviceService.getDeviceLogs(id, page, size));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<DeviceCategoryDTO>> getCategories() {
        return ResponseEntity.ok(deviceService.getCategories());
    }

    @GetMapping("/nearby")
    public ResponseEntity<Map<String, Object>> discoverNearby() {
        // Placeholder: return empty list, actual discovery happens on client side (BLE/mDNS)
        return ResponseEntity.ok(Map.of(
                "message", "使用客户端蓝牙/WiFi扫描发现附近设备",
                "devices", List.of()
        ));
    }

    @PostMapping("/discover")
    public ResponseEntity<Map<String, String>> triggerDiscovery() {
        // Placeholder: trigger backend-side mDNS/SSDP scan
        return ResponseEntity.ok(Map.of("message", "设备发现已触发"));
    }
}
