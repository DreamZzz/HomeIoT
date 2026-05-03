# CLAUDE.md

HomeIoT 家庭智能设备管理系统 - AI 协作开发指南

## 项目概述

基于 ai-workspace-template 搭建的智能家居管理系统，包含 PC Web 和 Mobile App 双端，支持 BLE/WiFi 自动发现附近智能硬件设备。

## 技术栈

| 层 | 技术 |
|---|---|
| Backend | Spring Boot 3.3.5, Java 17, Maven, PostgreSQL |
| Mobile | React Native 0.84.1, React 19 |
| PC Web | Next.js 14 (App Router), Ant Design 5.x |
| 实时通信 | STOMP over WebSocket |
| 设备发现 | BLE (react-native-ble-plx), mDNS (react-native-zeroconf), Web Bluetooth API |

## 项目结构

```
homeIoT/
  backend/           # Spring Boot API
  packages/
    shared/          # 共享 JS models/api/types
    mobile/          # React Native App
    web/             # Next.js PC Web 控制台
  scripts/           # Contract Sync
  contracts/         # Model Sync 配置
```

## 后端架构

DDD 分层: `contexts/{domain}/api → application → domain → infrastructure`

| Context | 说明 |
|---------|------|
| account | 用户认证、Profile |
| device | 设备管理、状态控制、设备发现 |
| home | 家庭/房间、成员角色权限 |

Provider 模式: 通过 `@ConditionalOnProperty` + 环境变量切换实现。

## 常用命令

```bash
# Backend
cd backend && ./start.sh local

# Mobile
cd packages/mobile && ./start.sh local

# PC Web
cd packages/web && npm run dev
```

## 数据库

PostgreSQL `homeiot_db`，Schema 基线: `backend/sql/bootstrap.sql`。
