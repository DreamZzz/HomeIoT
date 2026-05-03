package com.homeiot.platform.mqtt;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.homeiot.contexts.device.application.DeviceService;
import com.homeiot.contexts.device.domain.DeviceStatus;
import com.homeiot.platform.websocket.DeviceStatePushService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.integration.annotation.ServiceActivator;
import org.springframework.messaging.Message;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * Handles incoming MQTT messages from devices:
 * - state/report: device reports its current state
 * - event/report: device reports an event (motion detected, etc.)
 * - ota/progress: device reports OTA update progress
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DeviceMqttMessageHandler {

    private final DeviceService deviceService;
    private final DeviceStatePushService pushService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @ServiceActivator(inputChannel = "mqttInboundChannel")
    public void handleInboundMessage(Message<?> message) {
        String topic = (String) message.getHeaders().get("mqtt_receivedTopic");
        String payload = (String) message.getPayload();

        if (topic == null) return;

        log.info("MQTT received: topic={}, payload={}", topic, payload);

        try {
            String[] parts = topic.split("/");
            if (parts.length < 3) return;

            Long deviceId = Long.parseLong(parts[1]);
            String msgType = parts[2] + "/" + (parts.length > 3 ? parts[3] : "");

            switch (msgType) {
                case "state/report":
                    handleStateReport(deviceId, payload);
                    break;
                case "event/report":
                    handleEventReport(deviceId, payload);
                    break;
                case "ota/progress":
                    handleOtaProgress(deviceId, payload);
                    break;
            }
        } catch (Exception e) {
            log.error("Failed to handle MQTT message: {}", e.getMessage());
        }
    }

    private void handleStateReport(Long deviceId, String payload) throws Exception {
        @SuppressWarnings("unchecked")
        Map<String, Object> data = objectMapper.readValue(payload, Map.class);

        // Update device online status
        deviceService.updateOnlineStatus(deviceId, DeviceStatus.ONLINE);

        // Get device info for push
        var device = deviceService.getDevice(deviceId);

        // Push state changes to WebSocket clients
        @SuppressWarnings("unchecked")
        Map<String, Object> properties = (Map<String, Object>) data.get("properties");
        if (properties != null) {
            pushService.pushDeviceStateChange(deviceId, device.getHomeId(),
                    Map.of("properties", properties));
        }
    }

    private void handleEventReport(Long deviceId, String payload) throws Exception {
        @SuppressWarnings("unchecked")
        Map<String, Object> data = objectMapper.readValue(payload, Map.class);

        String eventType = (String) data.get("eventType");
        log.info("Device {} event: {} payload={}", deviceId, eventType, data.get("payload"));
        // Could trigger scene rules here in Phase 2
    }

    private void handleOtaProgress(Long deviceId, String payload) throws Exception {
        @SuppressWarnings("unchecked")
        Map<String, Object> data = objectMapper.readValue(payload, Map.class);

        int progress = data.get("progress") != null ? ((Number) data.get("progress")).intValue() : 0;
        String status = (String) data.get("status");
        log.info("Device {} OTA progress: {}% status={}", deviceId, progress, status);
    }
}
