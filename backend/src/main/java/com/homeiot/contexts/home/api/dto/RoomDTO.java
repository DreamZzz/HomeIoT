package com.homeiot.contexts.home.api.dto;

import com.homeiot.contexts.home.domain.Room;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class RoomDTO {

    private Long id;
    private Long homeId;
    private String name;
    private String icon;
    private Integer sortOrder;
    private LocalDateTime createdAt;

    public static RoomDTO from(Room room) {
        RoomDTO dto = new RoomDTO();
        dto.setId(room.getId());
        dto.setHomeId(room.getHomeId());
        dto.setName(room.getName());
        dto.setIcon(room.getIcon());
        dto.setSortOrder(room.getSortOrder());
        dto.setCreatedAt(room.getCreatedAt());
        return dto;
    }
}
