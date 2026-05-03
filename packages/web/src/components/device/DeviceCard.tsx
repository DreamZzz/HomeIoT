'use client';

import React, { useState } from 'react';
import { Card, Switch, Slider, Tag, Typography, Space, Dropdown, message } from 'antd';
import {
  BulbOutlined, PoweroffOutlined, MoreOutlined, EditOutlined, DeleteOutlined,
  ThunderboltOutlined, SafetyOutlined, VideoCameraOutlined, LockOutlined, HomeOutlined,
} from '@ant-design/icons';
import { deleteDevice } from '@/services/api';

const { Text } = Typography;

const categoryIcons: Record<string, React.ReactNode> = {
  LIGHT: <BulbOutlined />,
  CEILING_LIGHT: <BulbOutlined />,
  LIGHT_STRIP: <BulbOutlined />,
  SWITCH: <PoweroffOutlined />,
  OUTLET: <ThunderboltOutlined />,
  POWER_STRIP: <ThunderboltOutlined />,
  TEMPERATURE_SENSOR: <SafetyOutlined />,
  MOTION_SENSOR: <SafetyOutlined />,
  DOOR_SENSOR: <SafetyOutlined />,
  CURTAIN: <HomeOutlined />,
  CAMERA: <VideoCameraOutlined />,
  DOOR_LOCK: <LockOutlined />,
  GATEWAY: <HomeOutlined />,
};

interface DeviceCardProps {
  device: any;
  categoryMap: Record<string, string>;
  onToggle?: (deviceId: number, propertyKey: string, value: string) => void;
}

export default function DeviceCard({ device, categoryMap, onToggle }: DeviceCardProps) {
  const [powerOn, setPowerOn] = useState(device.onlineStatus === 'ONLINE');
  const [loading, setLoading] = useState(false);

  const isSwitchable = ['LIGHT', 'CEILING_LIGHT', 'LIGHT_STRIP', 'SWITCH', 'OUTLET', 'CURTAIN', 'FAN', 'AIR_PURIFIER'].includes(device.categoryType);
  const isDimmable = ['LIGHT', 'CEILING_LIGHT', 'LIGHT_STRIP'].includes(device.categoryType);
  const isOnline = device.onlineStatus === 'ONLINE';

  const handleToggle = async (checked: boolean) => {
    setLoading(true);
    try {
      onToggle?.(device.id, 'switch', checked ? 'on' : 'off');
      setPowerOn(checked);
    } catch {
      // error handled by parent
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteDevice(device.id);
      message.success('设备已删除');
      window.location.reload();
    } catch {
      message.error('删除失败');
    }
  };

  const menuItems = {
    items: [
      { key: 'edit', icon: <EditOutlined />, label: '编辑' },
      { key: 'delete', icon: <DeleteOutlined />, label: '删除', danger: true },
    ],
    onClick: ({ key }: { key: string }) => {
      if (key === 'delete') handleDelete();
    },
  };

  return (
    <Card
      hoverable
      style={{
        borderRadius: 12,
        opacity: isOnline ? 1 : 0.6,
      }}
      extra={
        <Dropdown menu={menuItems} trigger={['click']}>
          <MoreOutlined key="more" onClick={(e) => e.stopPropagation()} />
        </Dropdown>
      }
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: powerOn && isOnline ? '#e6f4ff' : '#f5f5f5',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, color: powerOn && isOnline ? '#1677ff' : '#999',
        }}>
          {categoryIcons[device.categoryType] || <PoweroffOutlined />}
        </div>
        <div style={{ flex: 1 }}>
          <Text strong style={{ fontSize: 15 }}>{device.name}</Text>
          <br />
          <Space size={4}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {categoryMap[device.categoryType] || device.categoryType}
            </Text>
            <Tag color={isOnline ? 'green' : 'red'} style={{ fontSize: 10, lineHeight: '16px' }}>
              {isOnline ? '在线' : '离线'}
            </Tag>
          </Space>
        </div>
      </div>

      <Text type="secondary" style={{ fontSize: 12 }}>
        型号: {device.model} · {device.connectionType}
      </Text>

      {isSwitchable && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
          <Text type="secondary">开关</Text>
          <Switch
            checked={powerOn}
            onChange={handleToggle}
            loading={loading}
            disabled={!isOnline}
          />
        </div>
      )}

      {isDimmable && powerOn && (
        <div style={{ marginTop: 12 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>亮度</Text>
          <Slider min={0} max={100} defaultValue={50} disabled={!isOnline} />
        </div>
      )}
    </Card>
  );
}
