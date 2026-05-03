'use client';

import React, { useState } from 'react';
import { Button, Card, Typography, message, Space } from 'antd';
import { LoginOutlined, UserOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { demoLogin } from '@/services/api';

const { Title, Text } = Typography;

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const data = await demoLogin();
      localStorage.setItem('homeiot_token', data.token);
      localStorage.setItem('homeiot_user', JSON.stringify(data.user || { displayName: 'Demo User' }));
      message.success(`欢迎回来，${data.user?.displayName || 'Demo User'}！`);
      router.replace('/dashboard');
    } catch (err: any) {
      message.error(err.response?.data?.message || '登录失败，请确认后端已启动');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
    }}>
      <Card style={{ width: 420, boxShadow: '0 16px 48px rgba(0,0,0,0.3)', borderRadius: 16 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 18,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: 32, color: '#fff',
          }}>
            🏠
          </div>
          <Title level={2} style={{ marginBottom: 4 }}>HomeIoT</Title>
          <Text type="secondary">家庭智能设备管理系统</Text>
        </div>

        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <Button
            type="primary"
            size="large"
            icon={<LoginOutlined />}
            loading={loading}
            onClick={handleDemoLogin}
            block
            style={{ height: 48, borderRadius: 8, fontSize: 16 }}
          >
            一键体验（Demo 登录）
          </Button>

          <Text type="secondary" style={{ display: 'block', textAlign: 'center', fontSize: 12 }}>
            演示模式 - 无需注册即可体验系统功能
          </Text>
        </Space>
      </Card>
    </div>
  );
}
