package com.homeiot.contexts.home.infrastructure;

import com.homeiot.contexts.home.domain.HomeMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HomeMemberRepository extends JpaRepository<HomeMember, Long> {

    List<HomeMember> findByHomeId(Long homeId);

    Optional<HomeMember> findByHomeIdAndUserId(Long homeId, Long userId);

    List<HomeMember> findByUserId(Long userId);

    boolean existsByHomeIdAndUserId(Long homeId, Long userId);
}
