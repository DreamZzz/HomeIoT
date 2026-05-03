package com.homeiot.contexts.device.api.dto;

import lombok.Data;

@Data
public class DeviceRegisterRequest {

    private Long homeId;
    private Long roomId;
    private String categoryType;
    private String name;
    private String model;
    private String manufacturer;
    private String macAddress;
    private String serialNumber;
    private String connectionType;
    private String connectionInfo;
    private String ipAddress;
    private String firmwareVersion;
}
