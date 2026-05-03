package com.homeiot.contexts.device.application;

import com.homeiot.contexts.device.api.dto.*;
import com.homeiot.contexts.device.domain.*;
import com.homeiot.contexts.device.infrastructure.*;
import com.homeiot.platform.mqtt.MqttPublisher;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DeviceService {

    private final DeviceRepository deviceRepository;
    private final DeviceCategoryRepository categoryRepository;
    private final DevicePropertyRepository propertyRepository;
    private final DeviceStateLogRepository stateLogRepository;
    private final MqttPublisher mqttPublisher;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional(readOnly = true)
    public List<DeviceDTO> listDevices(Long homeId, Long roomId, Long categoryId, String status) {
        List<Device> devices = deviceRepository.findByHomeId(homeId);
        if (roomId != null) {
            devices = devices.stream().filter(d -> roomId.equals(d.getRoomId())).collect(Collectors.toList());
        }
        if (categoryId != null) {
            devices = devices.stream().filter(d -> d.getCategory().getId().equals(categoryId)).collect(Collectors.toList());
        }
        if (status != null) {
            DeviceStatus ds = DeviceStatus.valueOf(status);
            devices = devices.stream().filter(d -> d.getOnlineStatus() == ds).collect(Collectors.toList());
        }
        return devices.stream().map(DeviceDTO::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DeviceDTO getDevice(Long id) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("设备不存在: " + id));
        return DeviceDTO.from(device);
    }

    @Transactional
    public DeviceDTO registerDevice(DeviceRegisterRequest req) {
        DeviceCategory category = categoryRepository.findByCategoryType(req.getCategoryType())
                .orElseThrow(() -> new RuntimeException("设备品类不存在: " + req.getCategoryType()));

        // Check duplicate MAC within same home
        if (req.getMacAddress() != null) {
            deviceRepository.findByHomeIdAndMacAddress(req.getHomeId(), req.getMacAddress())
                    .ifPresent(d -> { throw new RuntimeException("设备已存在: " + req.getMacAddress()); });
        }

        Device device = new Device();
        device.setHomeId(req.getHomeId());
        device.setRoomId(req.getRoomId());
        device.setCategory(category);
        device.setName(req.getName());
        device.setModel(req.getModel());
        device.setManufacturer(req.getManufacturer());
        device.setMacAddress(req.getMacAddress());
        device.setSerialNumber(req.getSerialNumber());
        device.setConnectionType(ConnectionType.valueOf(req.getConnectionType()));
        device.setConnectionInfo(req.getConnectionInfo());
        device.setIpAddress(req.getIpAddress());
        device.setFirmwareVersion(req.getFirmwareVersion());
        device.setOnlineStatus(DeviceStatus.ONLINE);
        device.setLastSeenAt(LocalDateTime.now());

        device = deviceRepository.save(device);
        return DeviceDTO.from(device);
    }

    @Transactional
    public DeviceDTO updateDevice(Long id, DeviceRegisterRequest req) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("设备不存在: " + id));

        if (req.getName() != null) device.setName(req.getName());
        if (req.getRoomId() != null) device.setRoomId(req.getRoomId());
        if (req.getMacAddress() != null) device.setMacAddress(req.getMacAddress());
        if (req.getIpAddress() != null) device.setIpAddress(req.getIpAddress());

        device = deviceRepository.save(device);
        return DeviceDTO.from(device);
    }

    @Transactional
    public void deleteDevice(Long id) {
        deviceRepository.deleteById(id);
    }

    @Transactional
    public void sendCommand(Long deviceId, DeviceCommandRequest req) {
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new RuntimeException("设备不存在: " + deviceId));

        if (device.getOnlineStatus() != DeviceStatus.ONLINE) {
            throw new RuntimeException("设备离线，无法执行命令");
        }

        // Publish command via MQTT to the real device
        try {
            String payload = objectMapper.writeValueAsString(Map.of(
                    "commandType", req.getCommandType() != null ? req.getCommandType() : "SET_PROPERTY",
                    "propertyKey", req.getPropertyKey() != null ? req.getPropertyKey() : "",
                    "value", req.getValue() != null ? req.getValue() : "",
                    "timestamp", System.currentTimeMillis()
            ));
            mqttPublisher.sendCommand(deviceId, req.getCommandType(), payload);
        } catch (Exception e) {
            throw new RuntimeException("MQTT命令发送失败: " + e.getMessage());
        }

        // Log the state change
        if (req.getPropertyKey() != null && req.getValue() != null) {
            DeviceStateLog log = new DeviceStateLog();
            log.setDeviceId(deviceId);
            log.setPropertyKey(req.getPropertyKey());
            log.setNewValue(req.getValue());
            log.setChangeSource("USER");
            stateLogRepository.save(log);
        }

        // Update device last seen
        device.setLastSeenAt(LocalDateTime.now());
        deviceRepository.save(device);
    }

    public List<DeviceProperty> getDeviceState(Long deviceId) {
        return propertyRepository.findByDeviceId(deviceId);
    }

    public Page<DeviceStateLog> getDeviceLogs(Long deviceId, int page, int size) {
        return stateLogRepository.findByDeviceIdOrderByCreatedAtDesc(deviceId, PageRequest.of(page, size));
    }

    public List<DeviceCategoryDTO> getCategories() {
        return categoryRepository.findAll().stream()
                .map(DeviceCategoryDTO::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public void updateOnlineStatus(Long deviceId, DeviceStatus status) {
        deviceRepository.findById(deviceId).ifPresent(device -> {
            device.setOnlineStatus(status);
            device.setLastSeenAt(LocalDateTime.now());
            deviceRepository.save(device);
        });
    }
}
