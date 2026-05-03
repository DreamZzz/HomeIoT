package com.homeiot.contexts.device.infrastructure;

import com.homeiot.contexts.device.domain.DeviceStateLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DeviceStateLogRepository extends JpaRepository<DeviceStateLog, Long> {

    Page<DeviceStateLog> findByDeviceIdOrderByCreatedAtDesc(Long deviceId, Pageable pageable);
}
