'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Row, Col, Typography, Button, Modal, Form, Input, List, Tag, Popconfirm,
  Select, Space, Empty, Spin, message,
} from 'antd';
import {
  PlusOutlined, HomeOutlined, DeleteOutlined, UserOutlined, ReloadOutlined,
} from '@ant-design/icons';
import { fetchHomes, createHome, fetchRooms } from '@/services/api';
import api from '@/services/api';

const { Title, Text } = Typography;

export default function HomesPage() {
  const [homes, setHomes] = useState<any[]>([]);
  const [rooms, setRooms] = useState<Record<number, any[]>>({});
  const [members, setMembers] = useState<Record<number, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [expandedHome, setExpandedHome] = useState<number | null>(null);
  const [form] = Form.useForm();

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchHomes();
      setHomes(data);
    } catch { message.error('Failed to load homes'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const loadRoomsAndMembers = async (homeId: number) => {
    if (expandedHome === homeId) { setExpandedHome(null); return; }
    setExpandedHome(homeId);
    try {
      const [roomData, memberData] = await Promise.all([
        fetchRooms(homeId),
        api.get(`/api/v1/homes/${homeId}/members`).then((r) => r.data),
      ]);
      setRooms((prev) => ({ ...prev, [homeId]: roomData }));
      setMembers((prev) => ({ ...prev, [homeId]: memberData }));
    } catch {}
  };

  const handleCreate = async (values: any) => {
    try {
      await createHome(values);
      message.success('Home created!');
      setShowCreate(false);
      form.resetFields();
      loadData();
    } catch { message.error('Failed to create home'); }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/v1/homes/${id}`);
      message.success('Home deleted');
      loadData();
    } catch { message.error('Failed to delete'); }
  };

  // Also create room directly
  const handleCreateRoom = async (homeId: number, name: string) => {
    try {
      await api.post(`/api/v1/homes/${homeId}/rooms`, { name, icon: 'room', sortOrder: 0 });
      message.success('Room added');
      loadRoomsAndMembers(homeId);
    } catch { message.error('Failed'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>Home Management</Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadData}>Refresh</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowCreate(true)}>
            New Home
          </Button>
        </Space>
      </div>

      <Spin spinning={loading}>
        {homes.length === 0 ? (
          <Empty description="No homes yet">
            <Button type="primary" onClick={() => setShowCreate(true)}>Create First Home</Button>
          </Empty>
        ) : (
          homes.map((home) => (
            <Card
              key={home.id}
              style={{ marginBottom: 16 }}
              title={
                <Space>
                  <HomeOutlined />
                  <Text strong>{home.name}</Text>
                  {home.address && <Tag>{home.address}</Tag>}
                  <Text type="secondary" style={{ fontSize: 12 }}>{home.timezone}</Text>
                </Space>
              }
              extra={
                <Space>
                  <Button size="small" onClick={() => loadRoomsAndMembers(home.id)}>
                    {expandedHome === home.id ? 'Collapse' : 'Details'}
                  </Button>
                  <Popconfirm title="Delete this home?" onConfirm={() => handleDelete(home.id)}>
                    <Button size="small" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>
              }
            >
              {expandedHome === home.id && (
                <Row gutter={24}>
                  <Col span={12}>
                    <Card title="Rooms" size="small" extra={
                      <AddRoomButton homeId={home.id} onAdd={handleCreateRoom} />
                    }>
                      {(rooms[home.id] || []).length === 0 ? (
                        <Text type="secondary">No rooms</Text>
                      ) : (
                        <List size="small" dataSource={rooms[home.id] || []}
                          renderItem={(r: any) => (
                            <List.Item>
                              <Text>{r.name}</Text>
                              <Tag>{r.sortOrder}</Tag>
                            </List.Item>
                          )}
                        />
                      )}
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card title="Members" size="small">
                      {(members[home.id] || []).length === 0 ? (
                        <Text type="secondary">No members</Text>
                      ) : (
                        <List size="small" dataSource={members[home.id] || []}
                          renderItem={(m: any) => (
                            <List.Item>
                              <Space>
                                <UserOutlined />
                                <Text>{m.nickname || `User ${m.userId}`}</Text>
                                <Tag color={m.role === 'OWNER' ? 'gold' : 'blue'}>{m.role}</Tag>
                              </Space>
                            </List.Item>
                          )}
                        />
                      )}
                    </Card>
                  </Col>
                </Row>
              )}
            </Card>
          ))
        )}
      </Spin>

      <Modal title="Create New Home" open={showCreate} onCancel={() => setShowCreate(false)}
        onOk={() => form.submit()} okText="Create">
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="Home Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. My Home" />
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input placeholder="e.g. Shanghai" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

function AddRoomButton({ homeId, onAdd }: { homeId: number; onAdd: (homeId: number, name: string) => void }) {
  const [name, setName] = useState('');
  const [show, setShow] = useState(false);
  return (
    <>
      <Button size="small" type="link" icon={<PlusOutlined />} onClick={() => setShow(true)}>Add</Button>
      <Modal title="Add Room" open={show} onCancel={() => setShow(false)}
        onOk={() => { onAdd(homeId, name); setShow(false); setName(''); }}>
        <Input placeholder="Room name" value={name} onChange={(e) => setName(e.target.value)} />
      </Modal>
    </>
  );
}
