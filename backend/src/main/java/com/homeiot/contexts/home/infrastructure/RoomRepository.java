package com.homeiot.contexts.home.infrastructure;

import com.homeiot.contexts.home.domain.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {

    List<Room> findByHomeIdOrderBySortOrder(Long homeId);
}
