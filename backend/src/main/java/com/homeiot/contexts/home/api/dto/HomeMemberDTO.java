package com.homeiot.contexts.home.api.dto;

import com.homeiot.contexts.home.domain.HomeMember;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class HomeMemberDTO {

    private Long id;
    private Long homeId;
    private Long userId;
    private String role;
    private String nickname;
    private LocalDateTime joinedAt;

    public static HomeMemberDTO from(HomeMember member) {
        HomeMemberDTO dto = new HomeMemberDTO();
        dto.setId(member.getId());
        dto.setHomeId(member.getHomeId());
        dto.setUserId(member.getUserId());
        dto.setRole(member.getRole());
        dto.setNickname(member.getNickname());
        dto.setJoinedAt(member.getJoinedAt());
        return dto;
    }
}
