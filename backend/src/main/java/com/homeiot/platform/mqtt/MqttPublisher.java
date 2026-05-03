package com.homeiot.platform.mqtt;

import lombok.RequiredArgsConstructor;
import org.springframework.integration.mqtt.support.MqttHeaders;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MqttPublisher {

    private final MessageChannel mqttOutboundChannel;

    /**
     * Send a command to a specific device via MQTT.
     */
    public void sendCommand(Long deviceId, String commandType, String payload) {
        String topic = "homeiot/" + deviceId + "/command";
        mqttOutboundChannel.send(MessageBuilder
                .withPayload(payload)
                .setHeader(MqttHeaders.TOPIC, topic)
                .setHeader(MqttHeaders.QOS, 1)
                .build());
    }

    /**
     * Send an OTA start command to a device via MQTT.
     */
    public void sendOtaStart(Long deviceId, String firmwareUrl, String firmwareMd5, String version) {
        String topic = "homeiot/" + deviceId + "/ota/start";
        String payload = String.format(
                "{\"firmwareUrl\":\"%s\",\"firmwareMd5\":\"%s\",\"firmwareVersion\":\"%s\"}",
                firmwareUrl, firmwareMd5, version);
        mqttOutboundChannel.send(MessageBuilder
                .withPayload(payload)
                .setHeader(MqttHeaders.TOPIC, topic)
                .setHeader(MqttHeaders.QOS, 1)
                .build());
    }
}
