package com.homeiot.contexts.device.domain;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "device_categories")
public class DeviceCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "category_type", nullable = false, unique = true, length = 50)
    private String categoryType;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 100)
    private String icon;

    @Column(name = "properties_schema", columnDefinition = "TEXT")
    private String propertiesSchema;

    @Column(columnDefinition = "TEXT")
    private String capabilities;
}
