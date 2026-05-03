package com.homeiot.contexts.device.infrastructure;

import com.homeiot.contexts.device.domain.DeviceProperty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DevicePropertyRepository extends JpaRepository<DeviceProperty, Long> {

    List<DeviceProperty> findByDeviceId(Long deviceId);

    List<DeviceProperty> findByDeviceIdAndIsWritableTrue(Long deviceId);
}
