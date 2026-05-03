package com.homeiot.contexts.device.infrastructure;

import com.homeiot.contexts.device.domain.Device;
import com.homeiot.contexts.device.domain.DeviceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeviceRepository extends JpaRepository<Device, Long>, JpaSpecificationExecutor<Device> {

    List<Device> findByHomeId(Long homeId);

    List<Device> findByHomeIdAndRoomId(Long homeId, Long roomId);

    List<Device> findByOnlineStatus(DeviceStatus status);

    Optional<Device> findByHomeIdAndMacAddress(Long homeId, String macAddress);

    Optional<Device> findBySerialNumber(String serialNumber);

    long countByHomeIdAndOnlineStatus(Long homeId, DeviceStatus status);
}
