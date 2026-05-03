package com.homeiot.contexts.home.api.dto;

import com.homeiot.contexts.home.domain.Home;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class HomeDTO {

    private Long id;
    private String name;
    private Long ownerId;
    private String address;
    private Double latitude;
    private Double longitude;
    private String timezone;
    private LocalDateTime createdAt;

    public static HomeDTO from(Home home) {
        HomeDTO dto = new HomeDTO();
        dto.setId(home.getId());
        dto.setName(home.getName());
        dto.setOwnerId(home.getOwnerId());
        dto.setAddress(home.getAddress());
        dto.setLatitude(home.getLatitude());
        dto.setLongitude(home.getLongitude());
        dto.setTimezone(home.getTimezone());
        dto.setCreatedAt(home.getCreatedAt());
        return dto;
    }
}
