'use client';

import React, { useState } from 'react';
import { Card, Row, Col, Typography, Statistic, Table, Select, Space } from 'antd';
import { ThunderboltOutlined, DashboardOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

// Mock energy data
const dailyData = [
  { key: '1', device: '客厅吸顶灯', type: 'Light', power: 24, usage: 8.5, cost: 0.34 },
  { key: '2', device: '客厅空调', type: 'AC', power: 1200, usage: 5.2, cost: 6.24 },
  { key: '3', device: '客厅电视', type: 'TV', power: 150, usage: 3.0, cost: 0.45 },
  { key: '4', device: '扫地机器人', type: 'Vacuum', power: 60, usage: 1.5, cost: 0.09 },
  { key: '5', device: '卧室净化器', type: 'Purifier', power: 55, usage: 4.0, cost: 0.22 },
  { key: '6', device: '卧室风扇', type: 'Fan', power: 40, usage: 6.0, cost: 0.24 },
];

const columns = [
  { title: 'Device', dataIndex: 'device', key: 'device' },
  { title: 'Type', dataIndex: 'type', key: 'type' },
  { title: 'Power (W)', dataIndex: 'power', key: 'power', sorter: (a: any, b: any) => a.power - b.power },
  { title: 'Usage (kWh)', dataIndex: 'usage', key: 'usage', sorter: (a: any, b: any) => a.usage - b.usage },
  { title: 'Cost (¥)', dataIndex: 'cost', key: 'cost', sorter: (a: any, b: any) => a.cost - b.cost,
    render: (v: number) => `¥${v.toFixed(2)}` },
];

export default function EnergyPage() {
  const [period, setPeriod] = useState('day');

  const totalUsage = dailyData.reduce((s, d) => s + d.usage, 0);
  const totalCost = dailyData.reduce((s, d) => s + d.cost, 0);
  const totalPower = dailyData.reduce((s, d) => s + d.power, 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>Energy Dashboard</Title>
        <Select value={period} onChange={setPeriod} style={{ width: 120 }}
          options={[
            { value: 'day', label: 'Today' },
            { value: 'week', label: 'This Week' },
            { value: 'month', label: 'This Month' },
          ]}
        />
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} lg={6}>
          <Card><Statistic title="Total Power" value={totalPower} suffix="W"
            prefix={<ThunderboltOutlined />} /></Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card><Statistic title="Total Usage" value={totalUsage.toFixed(1)} suffix="kWh"
            prefix={<DashboardOutlined />} /></Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card><Statistic title="Est. Cost" value={totalCost.toFixed(2)} prefix="¥" /></Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card><Statistic title="Devices" value={dailyData.length} suffix="monitored" /></Card>
        </Col>
      </Row>

      <Card title="Device Energy Breakdown">
        <div style={{ marginBottom: 16, padding: 16, background: '#f6f8fa', borderRadius: 8 }}>
          <Text type="secondary">
            Energy data is simulated for demo. Real consumption data will be collected from device power monitoring (power-monitor capability).
            Charts (ECharts/AntV) will be integrated when backend energy aggregation service is deployed.
          </Text>
        </div>
        <Table dataSource={dailyData} columns={columns} pagination={false} size="middle" />
      </Card>
    </div>
  );
}
