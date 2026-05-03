package com.homeiot.contexts.device.infrastructure;

import com.homeiot.contexts.device.domain.DeviceCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DeviceCategoryRepository extends JpaRepository<DeviceCategory, Long> {

    Optional<DeviceCategory> findByCategoryType(String categoryType);
}
