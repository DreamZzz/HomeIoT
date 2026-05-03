package com.homeiot.contexts.device.api.dto;

import com.homeiot.contexts.device.domain.DeviceCategory;
import lombok.Data;

@Data
public class DeviceCategoryDTO {

    private Long id;
    private String categoryType;
    private String name;
    private String icon;
    private String propertiesSchema;
    private String capabilities;

    public static DeviceCategoryDTO from(DeviceCategory category) {
        DeviceCategoryDTO dto = new DeviceCategoryDTO();
        dto.setId(category.getId());
        dto.setCategoryType(category.getCategoryType());
        dto.setName(category.getName());
        dto.setIcon(category.getIcon());
        dto.setPropertiesSchema(category.getPropertiesSchema());
        dto.setCapabilities(category.getCapabilities());
        return dto;
    }
}
