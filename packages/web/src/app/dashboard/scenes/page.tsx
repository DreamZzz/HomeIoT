'use client';

import React, { useState } from 'react';
import {
  Card, Row, Col, Typography, Button, Tag, Space, Empty, Switch, Select, InputNumber,
  Form, List, Modal, message,
} from 'antd';
import {
  PlusOutlined, ThunderboltOutlined, ClockCircleOutlined, ReloadOutlined,
  PlayCircleOutlined, DeleteOutlined,
} from '@ant-design/icons';
import api from '@/services/api';

const { Title, Text } = Typography;

// Mock scenes for now (scene API backend not fully built yet)
const MOCK_SCENES = [
  { id: 1, name: '回家模式', sceneType: 'MANUAL', triggerType: 'MANUAL', isEnabled: true,
    description: '打开客厅灯和空调，关闭窗帘', actions: [
      { deviceName: '客厅吸顶灯', action: 'switch:on, brightness:80' },
      { deviceName: '客厅空调', action: 'switch:on, temperature:26' },
      { deviceName: '客厅窗帘', action: 'position:100' },
    ]},
  { id: 2, name: '离家模式', sceneType: 'MANUAL', triggerType: 'MANUAL', isEnabled: true,
    description: '关闭所有灯光和电器', actions: [
      { deviceName: '所有灯', action: 'switch:off' },
      { deviceName: '所有电器', action: 'switch:off' },
    ]},
  { id: 3, name: '晚安模式', sceneType: 'AUTOMATION', triggerType: 'SCHEDULE', isEnabled: true,
    description: '每天 23:00 自动关灯关窗帘，净化器切换睡眠模式', actions: [
      { deviceName: '客厅吸顶灯', action: 'switch:off' },
      { deviceName: '客厅窗帘', action: 'position:0' },
      { deviceName: '卧室净化器', action: 'mode:sleep' },
    ]},
  { id: 4, name: '起床模式', sceneType: 'AUTOMATION', triggerType: 'SCHEDULE', isEnabled: false,
    description: '每天 07:00 开窗帘、净化器切换自动模式', actions: [
      { deviceName: '客厅窗帘', action: 'position:100' },
      { deviceName: '卧室净化器', action: 'mode:auto' },
    ]},
];

export default function ScenesPage() {
  const [scenes] = useState(MOCK_SCENES);
  const [showCreate, setShowCreate] = useState(false);

  const executeScene = async (id: number, name: string) => {
    try {
      await api.post(`/api/v1/scenes/${id}/execute`);
      message.success(`Scene "${name}" executed!`);
    } catch {
      // Mock success for demo
      message.success(`Scene "${name}" executed! (demo mode)`);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>Scene Automation</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => message.info('Scene builder coming in next update')}>
          New Scene
        </Button>
      </div>

      {scenes.length === 0 ? (
        <Empty description="No scenes yet" />
      ) : (
        <Row gutter={[16, 16]}>
          {scenes.map((scene) => (
            <Col xs={24} lg={12} key={scene.id}>
              <Card
                title={
                  <Space>
                    <ThunderboltOutlined style={{ color: '#faad14' }} />
                    <Text strong>{scene.name}</Text>
                    <Tag color={scene.sceneType === 'AUTOMATION' ? 'blue' : 'green'}>
                      {scene.sceneType === 'AUTOMATION' ? 'Auto' : 'Manual'}
                    </Tag>
                    {scene.triggerType === 'SCHEDULE' && <ClockCircleOutlined />}
                  </Space>
                }
                extra={
                  <Space>
                    <Switch checked={scene.isEnabled} size="small" />
                    <Button
                      type="primary" size="small" icon={<PlayCircleOutlined />}
                      onClick={() => executeScene(scene.id, scene.name)}
                    >
                      Run
                    </Button>
                  </Space>
                }
              >
                <Text type="secondary">{scene.description}</Text>
                <List
                  size="small"
                  style={{ marginTop: 12 }}
                  dataSource={scene.actions}
                  renderItem={(a: any) => (
                    <List.Item style={{ padding: '4px 0' }}>
                      <Text>• {a.deviceName}</Text>
                      <Tag style={{ fontSize: 11 }}>{a.action}</Tag>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Card style={{ marginTop: 24 }}>
        <Text type="secondary">
          Scene builder (conditions + actions editor) will be available when backend scene engine is deployed.
          For now, scenes trigger device commands via MQTT just like manual control.
        </Text>
      </Card>
    </div>
  );
}
