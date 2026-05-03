package com.homeiot.contexts.home.api.dto;

import lombok.Data;

@Data
public class RoomCreateRequest {

    private String name;
    private String icon;
    private Integer sortOrder;
}
