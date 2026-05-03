'use client';

import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Typography, List, Tag, Spin } from 'antd';
import {
  AppstoreOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { fetchDevices, fetchHomes } from '@/services/api';

const { Title, Text } = Typography;

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<any[]>([]);
  const [homes, setHomes] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetchDevices().catch(() => []),
      fetchHomes().catch(() => []),
    ]).then(([d, h]) => {
      setDevices(d);
      setHomes(h);
      setLoading(false);
    });
  }, []);

  const onlineDevices = devices.filter((d) => d.onlineStatus === 'ONLINE').length;
  const offlineDevices = devices.filter((d) => d.onlineStatus === 'OFFLINE').length;

  const stats = [
    { title: '我的家庭', value: homes.length, icon: <HomeOutlined />, color: '#1677ff' },
    { title: '设备总数', value: devices.length, icon: <AppstoreOutlined />, color: '#722ed1' },
    { title: '在线设备', value: onlineDevices, icon: <CheckCircleOutlined />, color: '#52c41a' },
    { title: '离线设备', value: offlineDevices, icon: <ThunderboltOutlined />, color: '#ff4d4f' },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>仪表盘</Title>

      <Spin spinning={loading}>
        <Row gutter={[16, 16]}>
          {stats.map((stat, index) => (
            <Col xs={12} sm={6} key={index}>
              <Card>
                <Statistic
                  title={stat.title}
                  value={stat.value}
                  prefix={React.cloneElement(stat.icon, { style: { color: stat.color } })}
                />
              </Card>
            </Col>
          ))}
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} lg={12}>
            <Card title="设备列表" extra={<a href="/dashboard/devices">查看全部</a>}>
              {devices.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: '#999' }}>
                  暂无设备，请先在设备管理页面添加
                </div>
              ) : (
                <List
                  size="small"
                  dataSource={devices.slice(0, 5)}
                  renderItem={(d: any) => (
                    <List.Item
                      extra={
                        <Tag color={d.onlineStatus === 'ONLINE' ? 'green' : 'red'}>
                          {d.onlineStatus === 'ONLINE' ? '在线' : '离线'}
                        </Tag>
                      }
                    >
                      <List.Item.Meta
                        title={d.name}
                        description={`${d.categoryName || d.categoryType} · ${d.model}`}
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="系统信息">
              <div style={{ padding: '20px 0' }}>
                <Text strong>HomeIoT 家庭智能设备管理系统</Text>
                <br /><br />
                <Text type="secondary">版本: v0.0.1 (MVP)</Text>
                <br />
                <Text type="secondary">后端: Spring Boot 3.3.5 / Java 17</Text>
                <br />
                <Text type="secondary">前端: Next.js 14 / React 18 / Ant Design 5</Text>
                <br />
                <Text type="secondary">数据库: PostgreSQL 16</Text>
                <br /><br />
                <Text type="secondary">
                  支持 BLE/WiFi 设备自动发现，WebSocket 实时状态推送
                </Text>
              </div>
            </Card>
          </Col>
        </Row>
      </Spin>
    </div>
  );
}
