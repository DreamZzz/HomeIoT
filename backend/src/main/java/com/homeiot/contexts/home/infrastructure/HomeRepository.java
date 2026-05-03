package com.homeiot.contexts.home.infrastructure;

import com.homeiot.contexts.home.domain.Home;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HomeRepository extends JpaRepository<Home, Long> {

    List<Home> findByOwnerId(Long ownerId);
}
