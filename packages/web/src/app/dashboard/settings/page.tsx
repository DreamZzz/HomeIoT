'use client';

import React from 'react';
import {
  Card, Row, Col, Typography, Switch, Button, Divider, Space, Tag, Descriptions, message,
} from 'antd';
import {
  SettingOutlined, ApiOutlined, DatabaseOutlined, WifiOutlined, CloudOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

export default function SettingsPage() {
  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>System Settings</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title={<Space><WifiOutlined />MQTT Configuration</Space>}>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="Broker">tcp://localhost:1883</Descriptions.Item>
              <Descriptions.Item label="Status"><Tag color="green">Connected</Tag></Descriptions.Item>
              <Descriptions.Item label="Client ID">homeiot-backend</Descriptions.Item>
              <Descriptions.Item label="Command Topic">homeiot/+/command</Descriptions.Item>
              <Descriptions.Item label="State Topic">homeiot/+/state/report</Descriptions.Item>
              <Descriptions.Item label="QoS">1</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title={<Space><DatabaseOutlined />Database</Space>}>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="Type">PostgreSQL 16</Descriptions.Item>
              <Descriptions.Item label="Host">localhost:5432</Descriptions.Item>
              <Descriptions.Item label="Database">homeiot_db</Descriptions.Item>
              <Descriptions.Item label="Tables">8 (homes, rooms, devices, ...)</Descriptions.Item>
              <Descriptions.Item label="Status"><Tag color="green">Connected</Tag></Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title={<Space><ApiOutlined />API & WebSocket</Space>}>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="REST API">http://localhost:8080/api/v1/</Descriptions.Item>
              <Descriptions.Item label="WebSocket">ws://localhost:8080/ws (STOMP)</Descriptions.Item>
              <Descriptions.Item label="Auth">JWT (demo-login enabled)</Descriptions.Item>
              <Descriptions.Item label="CORS Origins">localhost:3000, localhost:3001</Descriptions.Item>
              <Descriptions.Item label="Swagger">/api-docs (enabled in debug)</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title={<Space><CloudOutlined />Device Discovery</Space>}>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="BLE">
                <Tag>Mobile: react-native-ble-plx</Tag>
                <Tag>Web: Web Bluetooth API</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="WiFi / mDNS">
                <Tag>Mobile: react-native-zeroconf</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="MQTT Auto-register">
                <Switch defaultChecked disabled />
                <Text type="secondary" style={{ marginLeft: 8 }}>New devices auto-register on first state report</Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      <Divider />

      <Card title={<Space><SettingOutlined />System Info</Space>}>
        <Descriptions column={2} size="small">
          <Descriptions.Item label="Version">v0.0.1 (MVP)</Descriptions.Item>
          <Descriptions.Item label="Backend">Spring Boot 3.3.5 / Java 17</Descriptions.Item>
          <Descriptions.Item label="Web UI">Next.js 14 / React 18 / Ant Design 5</Descriptions.Item>
          <Descriptions.Item label="Mobile">React Native 0.84.1 (iOS)</Descriptions.Item>
          <Descriptions.Item label="MQTT Broker">EMQX 5.8</Descriptions.Item>
          <Descriptions.Item label="Architecture">DDD + Provider Pattern</Descriptions.Item>
          <Descriptions.Item label="Device Categories">23 types</Descriptions.Item>
          <Descriptions.Item label="Simulated Devices">7 devices online</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}
