package com.homeiot.contexts.device.domain;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "devices")
public class Device {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "home_id", nullable = false)
    private Long homeId;

    @Column(name = "room_id")
    private Long roomId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private DeviceCategory category;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 100)
    private String model;

    @Column(length = 100)
    private String manufacturer;

    @Column(name = "firmware_version", length = 50)
    private String firmwareVersion;

    @Column(name = "mac_address", length = 17)
    private String macAddress;

    @Column(name = "serial_number", length = 100)
    private String serialNumber;

    @Column(name = "connection_type", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private ConnectionType connectionType;

    @Column(name = "connection_info", columnDefinition = "TEXT")
    private String connectionInfo;

    @Column(name = "ip_address", length = 45)
    private String ipAddress;

    @Column(name = "online_status", length = 20)
    @Enumerated(EnumType.STRING)
    private DeviceStatus onlineStatus = DeviceStatus.OFFLINE;

    @Column(name = "last_seen_at")
    private LocalDateTime lastSeenAt;

    @Column(name = "is_favorite")
    private Boolean isFavorite = false;

    @Column(name = "sort_order")
    private Integer sortOrder = 0;

    @Column(columnDefinition = "TEXT")
    private String metadata;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
