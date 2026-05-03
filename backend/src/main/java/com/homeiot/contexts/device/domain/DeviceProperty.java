package com.homeiot.contexts.device.domain;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "device_properties")
public class DeviceProperty {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "device_id", nullable = false)
    private Long deviceId;

    @Column(name = "property_key", nullable = false, length = 50)
    private String propertyKey;

    @Column(name = "property_name", nullable = false, length = 100)
    private String propertyName;

    @Column(name = "value_type", nullable = false, length = 20)
    private String valueType;

    @Column(name = "current_value", length = 255)
    private String currentValue;

    @Column(name = "min_value")
    private Double minValue;

    @Column(name = "max_value")
    private Double maxValue;

    private Double step;

    @Column(length = 20)
    private String unit;

    @Column(name = "enum_values", columnDefinition = "TEXT")
    private String enumValues;

    @Column(name = "is_writable")
    private Boolean isWritable = true;

    @Column(name = "sort_order")
    private Integer sortOrder = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
}
