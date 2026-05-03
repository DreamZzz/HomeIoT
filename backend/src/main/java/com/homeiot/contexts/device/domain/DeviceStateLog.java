package com.homeiot.contexts.device.domain;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "device_state_logs")
public class DeviceStateLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "device_id", nullable = false)
    private Long deviceId;

    @Column(name = "property_key", nullable = false, length = 50)
    private String propertyKey;

    @Column(name = "old_value", length = 255)
    private String oldValue;

    @Column(name = "new_value", length = 255)
    private String newValue;

    @Column(name = "change_source", length = 20)
    private String changeSource;

    @Column(name = "operator_id")
    private Long operatorId;

    @Column(name = "scene_id")
    private Long sceneId;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}
