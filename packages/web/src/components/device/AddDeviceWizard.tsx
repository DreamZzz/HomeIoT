'use client';

import React, { useState, useEffect } from 'react';
import {
  Modal, Steps, Button, Card, Row, Col, Typography, Tag, Result, Spin, message, Select, Input, Form, Space,
} from 'antd';
import {
  WifiOutlined, BluetoothOutlined, PlusOutlined,
} from '@ant-design/icons';
import { fetchCategories, fetchHomes, fetchRooms, registerDevice } from '@/services/api';

const { Text } = Typography;

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AddDeviceWizard({ open, onClose }: Props) {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<string>();
  const [categories, setCategories] = useState<any[]>([]);
  const [homes, setHomes] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [selectedHome, setSelectedHome] = useState<number>();
  const [selectedRoom, setSelectedRoom] = useState<number>();
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      fetchCategories().then(setCategories).catch(() => {});
      fetchHomes().then((data) => { setHomes(data); if (data[0]) setSelectedHome(data[0].id); }).catch(() => {});
    }
  }, [open]);

  useEffect(() => {
    if (selectedHome) {
      fetchRooms(selectedHome).then(setRooms).catch(() => {});
    }
  }, [selectedHome]);

  const startBluetoothScan = async () => {
    setScanning(true);
    try {
      if (typeof navigator !== 'undefined' && 'bluetooth' in navigator) {
        await (navigator as any).bluetooth.requestDevice({
          acceptAllDevices: true,
          optionalServices: ['0000180a-0000-1000-8000-00805f9b34fb'],
        });
        message.info('蓝牙设备已选择，请完善设备信息');
        setStep(2);
      }
    } catch (err: any) {
      if (err.name !== 'NotFoundError') {
        message.error('蓝牙扫描失败');
      }
    } finally {
      setScanning(false);
    }
  };

  const handleManualAdd = () => {
    setStep(2);
  };

  const handleSubmit = async (values: any) => {
    if (!selectedHome) { message.error('请选择家庭'); return; }
    setSubmitting(true);
    try {
      await registerDevice({
        homeId: selectedHome,
        roomId: selectedRoom || null,
        categoryType: category,
        name: values.name,
        model: values.model || 'HI-GENERIC-001',
        manufacturer: values.manufacturer || 'HomeIoT',
        macAddress: values.macAddress || `AA:BB:${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
        connectionType: values.connectionType || 'WIFI',
        ipAddress: values.ipAddress || '192.168.1.100',
        firmwareVersion: '1.0.0',
      });
      message.success('设备添加成功！');
      onClose();
    } catch (err: any) {
      message.error(err.response?.data?.message || '添加失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep(0);
    setCategory(undefined);
    form.resetFields();
    onClose();
  };

  const renderStepContent = () => {
    switch (step) {
      case 0:
        return (
          <div>
            <Text type="secondary" style={{ marginBottom: 16, display: 'block' }}>
              选择要添加的设备品类（{categories.length} 种品类可用）
            </Text>
            <Row gutter={[12, 12]}>
              {categories.slice(0, 12).map((cat) => (
                <Col span={6} key={cat.categoryType}>
                  <Card
                    hoverable
                    size="small"
                    style={{
                      textAlign: 'center',
                      border: category === cat.categoryType ? '2px solid #1677ff' : undefined,
                    }}
                    onClick={() => { setCategory(cat.categoryType); setStep(1); }}
                  >
                    <div style={{ fontSize: 24, marginBottom: 4 }}>📱</div>
                    <Text style={{ fontSize: 12 }}>{cat.name}</Text>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        );

      case 1:
        return (
          <div>
            <Text type="secondary" style={{ marginBottom: 16, display: 'block' }}>
              选择发现方式添加 <Tag color="blue">{categories.find((c) => c.categoryType === category)?.name || category}</Tag>
            </Text>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Card hoverable size="small" onClick={startBluetoothScan}>
                <Space>
                  {scanning ? <Spin size="small" /> : <BluetoothOutlined />}
                  <div>
                    <Text strong>蓝牙扫描</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>搜索附近的 BLE 设备（需要 Chrome/Edge 浏览器）</Text>
                  </div>
                </Space>
              </Card>
              <Card hoverable size="small" onClick={handleManualAdd}>
                <Space>
                  <PlusOutlined />
                  <div>
                    <Text strong>手动添加</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>手动填写设备信息快速注册</Text>
                  </div>
                </Space>
              </Card>
            </Space>
          </div>
        );

      case 2:
        return (
          <div>
            <Text type="secondary" style={{ marginBottom: 16, display: 'block' }}>
              填写设备信息
            </Text>

            <div style={{ marginBottom: 16 }}>
              <Text strong>所属家庭：</Text>
              <Select
                value={selectedHome}
                onChange={setSelectedHome}
                style={{ width: '100%', marginTop: 8 }}
                options={homes.map((h) => ({ value: h.id, label: h.name }))}
                placeholder="选择家庭"
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <Text strong>所属房间（可选）：</Text>
              <Select
                value={selectedRoom}
                onChange={setSelectedRoom}
                allowClear
                style={{ width: '100%', marginTop: 8 }}
                options={rooms.map((r) => ({ value: r.id, label: r.name }))}
                placeholder="选择房间"
              />
            </div>

            <Form form={form} layout="vertical" onFinish={handleSubmit}>
              <Form.Item name="name" label="设备名称" rules={[{ required: true, message: '请输入设备名称' }]}>
                <Input placeholder={`给${categories.find((c) => c.categoryType === category)?.name || '设备'}起个名字`} />
              </Form.Item>
              <Form.Item name="model" label="设备型号">
                <Input placeholder="HI-GENERIC-001" />
              </Form.Item>
              <Form.Item name="manufacturer" label="制造商">
                <Input placeholder="HomeIoT" />
              </Form.Item>
              <Form.Item name="connectionType" label="连接方式">
                <Select
                  defaultValue="WIFI"
                  options={[
                    { value: 'WIFI', label: 'WiFi' },
                    { value: 'BLE', label: '蓝牙 BLE' },
                    { value: 'ZIGBEE', label: 'Zigbee' },
                    { value: 'THREAD', label: 'Thread' },
                  ]}
                />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={submitting} block size="large">
                  完成添加
                </Button>
              </Form.Item>
            </Form>
          </div>
        );
    }
  };

  return (
    <Modal
      title="添加设备"
      open={open}
      onCancel={handleClose}
      footer={null}
      width={640}
      destroyOnClose
    >
      <Steps
        current={step}
        size="small"
        style={{ marginBottom: 24 }}
        items={[
          { title: '选择品类' },
          { title: '发现方式' },
          { title: '填写信息' },
        ]}
      />
      {renderStepContent()}
      <div style={{ marginTop: 24, textAlign: 'right' }}>
        {step > 0 && (
          <Button onClick={() => setStep(step - 1)} style={{ marginRight: 8 }}>上一步</Button>
        )}
        <Button onClick={handleClose}>取消</Button>
      </div>
    </Modal>
  );
}
