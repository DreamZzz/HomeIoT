package com.homeiot.platform.websocket;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DeviceStatePushService {

    private final SimpMessagingTemplate messagingTemplate;

    public void pushDeviceStateChange(Long deviceId, Long homeId, Map<String, Object> changes) {
        Map<String, Object> message = Map.of(
                "type", "DEVICE_STATE_CHANGED",
                "deviceId", deviceId,
                "homeId", homeId,
                "changes", changes,
                "timestamp", Instant.now().toString()
        );

        messagingTemplate.convertAndSend("/topic/devices/" + deviceId + "/state", message);
        messagingTemplate.convertAndSend("/topic/homes/" + homeId + "/devices", message);
    }

    public void pushDeviceOnlineStatus(Long deviceId, Long homeId, String status) {
        Map<String, Object> message = Map.of(
                "type", "DEVICE_ONLINE_STATUS",
                "deviceId", deviceId,
                "homeId", homeId,
                "onlineStatus", status,
                "timestamp", Instant.now().toString()
        );

        messagingTemplate.convertAndSend("/topic/devices/" + deviceId + "/state", message);
        messagingTemplate.convertAndSend("/topic/homes/" + homeId + "/devices", message);
    }

    public void pushNotification(Long userId, String type, String title, String body) {
        Map<String, Object> message = Map.of(
                "type", type,
                "title", title,
                "body", body,
                "timestamp", Instant.now().toString()
        );

        messagingTemplate.convertAndSend("/topic/users/" + userId + "/notifications", message);
    }
}
