-- HomeIoT demo seed data

INSERT INTO users (username, display_name, email, password, region)
VALUES
  ('demo_admin', 'Demo Admin', 'demo-admin@example.com', '$2y$10$kPWjg8rS0.C8pkvU4/H2G.K8rkV8HL5jPbelabJC143LgLDKnvnnG', 'Shanghai')
ON CONFLICT (username) DO NOTHING;

-- Device categories
INSERT INTO device_categories (category_type, name, icon, capabilities) VALUES
('LIGHT', '智能灯', 'bulb', '["switch","brightness","color_temp"]'),
('CEILING_LIGHT', '吸顶灯', 'ceiling-light', '["switch","brightness","color_temp"]'),
('LIGHT_STRIP', '灯带', 'strip', '["switch","brightness","color"]'),
('SWITCH', '智能开关', 'switch', '["switch"]'),
('OUTLET', '智能插座', 'outlet', '["switch","power_monitor"]'),
('POWER_STRIP', '插排', 'power-strip', '["switch","power_monitor"]'),
('TEMPERATURE_SENSOR', '温湿度传感器', 'sensor-temp', '["temperature","humidity","battery"]'),
('MOTION_SENSOR', '人体传感器', 'sensor-motion', '["motion","battery"]'),
('DOOR_SENSOR', '门窗传感器', 'sensor-door', '["contact","battery"]'),
('SMOKE_SENSOR', '烟雾传感器', 'sensor-smoke', '["smoke","battery"]'),
('WATER_SENSOR', '水浸传感器', 'sensor-water', '["water","battery"]'),
('AC', '空调伴侣', 'ac', '["switch","temperature","mode","fan_speed"]'),
('TV', '电视控制器', 'tv', '["switch","volume","channel","input"]'),
('FAN', '风扇', 'fan', '["switch","speed","mode"]'),
('CURTAIN', '窗帘电机', 'curtain', '["position"]'),
('CAMERA', '摄像头', 'camera', '["stream","motion_detect","night_vision"]'),
('DOOR_LOCK', '智能门锁', 'door-lock', '["lock","battery","access_log"]'),
('ALARM', '报警器', 'alarm', '["alarm_status","volume"]'),
('AIR_PURIFIER', '空气净化器', 'purifier', '["switch","mode","filter_life"]'),
('HUMIDIFIER', '加湿器', 'humidifier', '["switch","humidity","water_level"]'),
('ROBOT_VACUUM', '扫地机器人', 'vacuum', '["switch","mode","battery","map"]'),
('GATEWAY', '智能网关', 'gateway', '["connected_devices"]'),
('BRIDGE', '桥接器', 'bridge', '["connected_devices"]')
ON CONFLICT (category_type) DO NOTHING;
