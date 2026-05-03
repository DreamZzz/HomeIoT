package com.homeiot.contexts.home.api;

import com.homeiot.contexts.home.api.dto.*;
import com.homeiot.contexts.home.application.HomeService;
import com.homeiot.platform.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/homes")
@RequiredArgsConstructor
public class HomeController {

    private final HomeService homeService;
    private final CurrentUserService currentUserService;

    @GetMapping
    public ResponseEntity<List<HomeDTO>> listHomes() {
        Long userId = currentUserService.getCurrentUserId();
        return ResponseEntity.ok(homeService.listHomes(userId));
    }

    @PostMapping
    public ResponseEntity<HomeDTO> createHome(@RequestBody HomeCreateRequest request) {
        Long userId = currentUserService.getCurrentUserId();
        return ResponseEntity.ok(homeService.createHome(userId, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<HomeDTO> getHome(@PathVariable Long id) {
        return ResponseEntity.ok(homeService.getHome(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HomeDTO> updateHome(@PathVariable Long id, @RequestBody HomeCreateRequest request) {
        return ResponseEntity.ok(homeService.updateHome(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteHome(@PathVariable Long id) {
        homeService.deleteHome(id);
        return ResponseEntity.ok(Map.of("message", "家庭已删除"));
    }

    // Rooms
    @GetMapping("/{homeId}/rooms")
    public ResponseEntity<List<RoomDTO>> listRooms(@PathVariable Long homeId) {
        return ResponseEntity.ok(homeService.listRooms(homeId));
    }

    @PostMapping("/{homeId}/rooms")
    public ResponseEntity<RoomDTO> createRoom(@PathVariable Long homeId, @RequestBody RoomCreateRequest request) {
        return ResponseEntity.ok(homeService.createRoom(homeId, request));
    }

    @PutMapping("/{homeId}/rooms/{roomId}")
    public ResponseEntity<RoomDTO> updateRoom(@PathVariable Long homeId, @PathVariable Long roomId, @RequestBody RoomCreateRequest request) {
        return ResponseEntity.ok(homeService.updateRoom(homeId, roomId, request));
    }

    @DeleteMapping("/{homeId}/rooms/{roomId}")
    public ResponseEntity<Map<String, String>> deleteRoom(@PathVariable Long homeId, @PathVariable Long roomId) {
        homeService.deleteRoom(homeId, roomId);
        return ResponseEntity.ok(Map.of("message", "房间已删除"));
    }

    // Members
    @GetMapping("/{homeId}/members")
    public ResponseEntity<List<HomeMemberDTO>> listMembers(@PathVariable Long homeId) {
        return ResponseEntity.ok(homeService.listMembers(homeId));
    }

    @PostMapping("/{homeId}/members")
    public ResponseEntity<HomeMemberDTO> addMember(@PathVariable Long homeId, @RequestBody Map<String, Object> body) {
        Long userId = Long.valueOf(body.get("userId").toString());
        String role = (String) body.getOrDefault("role", "MEMBER");
        return ResponseEntity.ok(homeService.addMember(homeId, userId, role));
    }

    @DeleteMapping("/{homeId}/members/{userId}")
    public ResponseEntity<Map<String, String>> removeMember(@PathVariable Long homeId, @PathVariable Long userId) {
        homeService.removeMember(homeId, userId);
        return ResponseEntity.ok(Map.of("message", "成员已移除"));
    }
}
