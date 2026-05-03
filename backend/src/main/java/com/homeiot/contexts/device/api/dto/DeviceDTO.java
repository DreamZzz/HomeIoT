package com.homeiot.contexts.device.api.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class DeviceDTO {

    private Long id;
    private Long homeId;
    private Long roomId;
    private String roomName;
    private String categoryType;
    private String categoryName;
    private String name;
    private String model;
    private String manufacturer;
    private String firmwareVersion;
    private String macAddress;
    private String serialNumber;
    private String connectionType;
    private String ipAddress;
    private String onlineStatus;
    private LocalDateTime lastSeenAt;
    private Boolean isFavorite;
    private Integer sortOrder;
    private LocalDateTime createdAt;

    public static DeviceDTO from(com.homeiot.contexts.device.domain.Device device) {
        DeviceDTO dto = new DeviceDTO();
        dto.setId(device.getId());
        dto.setHomeId(device.getHomeId());
        dto.setRoomId(device.getRoomId());
        dto.setCategoryType(device.getCategory().getCategoryType());
        dto.setCategoryName(device.getCategory().getName());
        dto.setName(device.getName());
        dto.setModel(device.getModel());
        dto.setManufacturer(device.getManufacturer());
        dto.setFirmwareVersion(device.getFirmwareVersion());
        dto.setMacAddress(device.getMacAddress());
        dto.setSerialNumber(device.getSerialNumber());
        dto.setConnectionType(device.getConnectionType().name());
        dto.setIpAddress(device.getIpAddress());
        dto.setOnlineStatus(device.getOnlineStatus().name());
        dto.setLastSeenAt(device.getLastSeenAt());
        dto.setIsFavorite(device.getIsFavorite());
        dto.setSortOrder(device.getSortOrder());
        dto.setCreatedAt(device.getCreatedAt());
        return dto;
    }
}
