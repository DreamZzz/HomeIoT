'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Row, Col, Card, Input, Select, Button, Space, Tag, Typography, Empty, Spin, message,
} from 'antd';
import {
  PlusOutlined, SearchOutlined, AppstoreOutlined, UnorderedListOutlined, ReloadOutlined,
} from '@ant-design/icons';
import DeviceCard from '@/components/device/DeviceCard';
import AddDeviceWizard from '@/components/device/AddDeviceWizard';
import { fetchDevices, fetchCategories, sendDeviceCommand } from '@/services/api';

const { Title } = Typography;

export default function DevicesPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>();
  const [statusFilter, setStatusFilter] = useState<string>();
  const [showAddWizard, setShowAddWizard] = useState(false);
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<any[]>([]);
  const [categories, setCategories] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [deviceData, catData] = await Promise.all([
        fetchDevices(),
        fetchCategories(),
      ]);
      setDevices(deviceData);
      const catMap: Record<string, string> = {};
      catData.forEach((c: any) => { catMap[c.categoryType] = c.name; });
      setCategories(catMap);
    } catch (err: any) {
      message.error('Failed to load devices: ' + (err.message || 'Backend not available'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleToggle = async (deviceId: number, propertyKey: string, value: string) => {
    try {
      await sendDeviceCommand(deviceId, {
        commandType: 'SET_PROPERTY',
        propertyKey,
        value,
      });
      message.success('Command sent');
      loadData();
    } catch (_e) {
      message.error('Command failed');
    }
  };

  const filteredDevices = devices.filter((d) => {
    if (searchText && !d.name?.includes(searchText)) return false;
    if (categoryFilter && d.categoryType !== categoryFilter) return false;
    if (statusFilter && d.onlineStatus !== statusFilter) return false;
    return true;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>Device Management</Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadData}>Refresh</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowAddWizard(true)}>
            Add Device
          </Button>
        </Space>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap size="middle">
          <Input
            placeholder="Search devices"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 200 }}
            allowClear
          />
          <Select
            placeholder="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            allowClear
            style={{ width: 160 }}
            options={Object.entries(categories).map(([k, v]) => ({ value: k, label: v }))}
          />
          <Select
            placeholder="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            allowClear
            style={{ width: 120 }}
            options={[
              { value: 'ONLINE', label: 'Online' },
              { value: 'OFFLINE', label: 'Offline' },
            ]}
          />
          <Button.Group>
            <Button
              icon={<AppstoreOutlined />}
              type={viewMode === 'grid' ? 'primary' : 'default'}
              onClick={() => setViewMode('grid')}
            />
            <Button
              icon={<UnorderedListOutlined />}
              type={viewMode === 'list' ? 'primary' : 'default'}
              onClick={() => setViewMode('list')}
            />
          </Button.Group>
        </Space>
      </Card>

      <Spin spinning={loading}>
        {filteredDevices.length === 0 && !loading ? (
          <Card>
            <Empty
              description="No devices yet"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowAddWizard(true)}>
                Add First Device
              </Button>
            </Empty>
          </Card>
        ) : viewMode === 'grid' ? (
          <Row gutter={[16, 16]}>
            {filteredDevices.map((device) => (
              <Col xs={24} sm={12} md={8} lg={6} key={device.id}>
                <DeviceCard device={device} categoryMap={categories} onToggle={handleToggle} />
              </Col>
            ))}
          </Row>
        ) : (
          <Card>
            {filteredDevices.map((device) => (
              <div key={device.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 0', borderBottom: '1px solid #f0f0f0',
              }}>
                <div>
                  <Typography.Text strong>{device.name}</Typography.Text>
                  <br />
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {categories[device.categoryType] || device.categoryType} · {device.model}
                  </Typography.Text>
                </div>
                <Tag color={device.onlineStatus === 'ONLINE' ? 'green' : 'red'}>
                  {device.onlineStatus === 'ONLINE' ? 'Online' : 'Offline'}
                </Tag>
              </div>
            ))}
          </Card>
        )}
      </Spin>

      <AddDeviceWizard
        open={showAddWizard}
        onClose={() => { setShowAddWizard(false); loadData(); }}
      />
    </div>
  );
}
