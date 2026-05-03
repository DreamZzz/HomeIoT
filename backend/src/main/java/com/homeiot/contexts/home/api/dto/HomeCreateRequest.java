package com.homeiot.contexts.home.api.dto;

import lombok.Data;

@Data
public class HomeCreateRequest {

    private String name;
    private String address;
    private Double latitude;
    private Double longitude;
    private String timezone;
}
