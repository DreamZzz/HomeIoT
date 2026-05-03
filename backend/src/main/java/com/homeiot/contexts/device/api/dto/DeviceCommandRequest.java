package com.homeiot.contexts.device.api.dto;

import lombok.Data;
import java.util.Map;

@Data
public class DeviceCommandRequest {

    private String commandType;
    private String propertyKey;
    private String value;
    private Map<String, Object> payload;
}
