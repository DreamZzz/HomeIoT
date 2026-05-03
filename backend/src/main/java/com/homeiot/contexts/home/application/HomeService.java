package com.homeiot.contexts.home.application;

import com.homeiot.contexts.home.api.dto.*;
import com.homeiot.contexts.home.domain.*;
import com.homeiot.contexts.home.infrastructure.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HomeService {

    private final HomeRepository homeRepository;
    private final RoomRepository roomRepository;
    private final HomeMemberRepository memberRepository;

    // Homes
    public List<HomeDTO> listHomes(Long userId) {
        List<HomeMember> memberships = memberRepository.findByUserId(userId);
        List<Long> homeIds = memberships.stream().map(HomeMember::getHomeId).collect(Collectors.toList());
        return homeRepository.findAllById(homeIds).stream()
                .map(HomeDTO::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public HomeDTO createHome(Long userId, HomeCreateRequest req) {
        Home home = new Home();
        home.setName(req.getName());
        home.setOwnerId(userId);
        home.setAddress(req.getAddress());
        home.setLatitude(req.getLatitude());
        home.setLongitude(req.getLongitude());
        home.setTimezone(req.getTimezone() != null ? req.getTimezone() : "Asia/Shanghai");
        home = homeRepository.save(home);

        // Add creator as OWNER
        HomeMember member = new HomeMember();
        member.setHomeId(home.getId());
        member.setUserId(userId);
        member.setRole("OWNER");
        memberRepository.save(member);

        // Create default rooms
        createDefaultRoom(home.getId(), "客厅", "living-room", 0);
        createDefaultRoom(home.getId(), "主卧", "bedroom", 1);
        createDefaultRoom(home.getId(), "次卧", "bedroom", 2);
        createDefaultRoom(home.getId(), "厨房", "kitchen", 3);
        createDefaultRoom(home.getId(), "卫生间", "bathroom", 4);

        return HomeDTO.from(home);
    }

    private void createDefaultRoom(Long homeId, String name, String icon, int sortOrder) {
        Room room = new Room();
        room.setHomeId(homeId);
        room.setName(name);
        room.setIcon(icon);
        room.setSortOrder(sortOrder);
        roomRepository.save(room);
    }

    public HomeDTO getHome(Long id) {
        Home home = homeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("家庭不存在: " + id));
        return HomeDTO.from(home);
    }

    @Transactional
    public HomeDTO updateHome(Long id, HomeCreateRequest req) {
        Home home = homeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("家庭不存在: " + id));
        if (req.getName() != null) home.setName(req.getName());
        if (req.getAddress() != null) home.setAddress(req.getAddress());
        home = homeRepository.save(home);
        return HomeDTO.from(home);
    }

    @Transactional
    public void deleteHome(Long id) {
        homeRepository.deleteById(id);
    }

    // Rooms
    public List<RoomDTO> listRooms(Long homeId) {
        return roomRepository.findByHomeIdOrderBySortOrder(homeId).stream()
                .map(RoomDTO::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public RoomDTO createRoom(Long homeId, RoomCreateRequest req) {
        Room room = new Room();
        room.setHomeId(homeId);
        room.setName(req.getName());
        room.setIcon(req.getIcon());
        room.setSortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0);
        room = roomRepository.save(room);
        return RoomDTO.from(room);
    }

    @Transactional
    public RoomDTO updateRoom(Long homeId, Long roomId, RoomCreateRequest req) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("房间不存在: " + roomId));
        if (req.getName() != null) room.setName(req.getName());
        if (req.getIcon() != null) room.setIcon(req.getIcon());
        room = roomRepository.save(room);
        return RoomDTO.from(room);
    }

    @Transactional
    public void deleteRoom(Long homeId, Long roomId) {
        roomRepository.deleteById(roomId);
    }

    // Members
    public List<HomeMemberDTO> listMembers(Long homeId) {
        return memberRepository.findByHomeId(homeId).stream()
                .map(HomeMemberDTO::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public HomeMemberDTO addMember(Long homeId, Long userId, String role) {
        if (memberRepository.existsByHomeIdAndUserId(homeId, userId)) {
            throw new RuntimeException("用户已在家庭中");
        }
        HomeMember member = new HomeMember();
        member.setHomeId(homeId);
        member.setUserId(userId);
        member.setRole(role != null ? role : "MEMBER");
        member = memberRepository.save(member);
        return HomeMemberDTO.from(member);
    }

    @Transactional
    public void removeMember(Long homeId, Long userId) {
        HomeMember member = memberRepository.findByHomeIdAndUserId(homeId, userId)
                .orElseThrow(() -> new RuntimeException("成员不存在"));
        if ("OWNER".equals(member.getRole())) {
            throw new RuntimeException("不能移除家庭所有者");
        }
        memberRepository.delete(member);
    }
}
