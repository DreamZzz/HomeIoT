-- HomeIoT baseline schema

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(50),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    password VARCHAR(120) NOT NULL,
    avatar_url VARCHAR(255),
    bio VARCHAR(200),
    gender VARCHAR(20),
    birthday DATE,
    region VARCHAR(100),
    default_home_id BIGINT,
    failed_login_attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Homes: family spaces
CREATE TABLE IF NOT EXISTS homes (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    address VARCHAR(255),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    timezone VARCHAR(50) DEFAULT 'Asia/Shanghai',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rooms: room groups within a home
CREATE TABLE IF NOT EXISTS rooms (
    id BIGSERIAL PRIMARY KEY,
    home_id BIGINT NOT NULL REFERENCES homes(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50),
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Home members: family members with roles
CREATE TABLE IF NOT EXISTS home_members (
    id BIGSERIAL PRIMARY KEY,
    home_id BIGINT NOT NULL REFERENCES homes(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL DEFAULT 'MEMBER',
    nickname VARCHAR(50),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_home_member UNIQUE (home_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_home_members_user_id ON home_members(user_id);

-- Device categories: device type definitions
CREATE TABLE IF NOT EXISTS device_categories (
    id BIGSERIAL PRIMARY KEY,
    category_type VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(100),
    properties_schema TEXT,
    capabilities TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Devices: device instances
CREATE TABLE IF NOT EXISTS devices (
    id BIGSERIAL PRIMARY KEY,
    home_id BIGINT NOT NULL REFERENCES homes(id) ON DELETE CASCADE,
    room_id BIGINT REFERENCES rooms(id) ON DELETE SET NULL,
    category_id BIGINT NOT NULL REFERENCES device_categories(id),
    name VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    manufacturer VARCHAR(100),
    firmware_version VARCHAR(50),
    mac_address VARCHAR(17),
    serial_number VARCHAR(100) UNIQUE,
    connection_type VARCHAR(20) NOT NULL,
    connection_info TEXT,
    ip_address VARCHAR(45),
    online_status VARCHAR(20) DEFAULT 'OFFLINE',
    last_seen_at TIMESTAMP,
    is_favorite BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    metadata TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_device_mac UNIQUE (home_id, mac_address)
);

CREATE INDEX IF NOT EXISTS idx_devices_home_id ON devices(home_id);
CREATE INDEX IF NOT EXISTS idx_devices_room_id ON devices(room_id);
CREATE INDEX IF NOT EXISTS idx_devices_online_status ON devices(online_status);

-- Device properties: dynamic property definitions
CREATE TABLE IF NOT EXISTS device_properties (
    id BIGSERIAL PRIMARY KEY,
    device_id BIGINT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    property_key VARCHAR(50) NOT NULL,
    property_name VARCHAR(100) NOT NULL,
    value_type VARCHAR(20) NOT NULL,
    current_value VARCHAR(255),
    min_value DOUBLE PRECISION,
    max_value DOUBLE PRECISION,
    step DOUBLE PRECISION,
    unit VARCHAR(20),
    enum_values TEXT,
    is_writable BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_device_property UNIQUE (device_id, property_key)
);

-- Device state logs: state change history
CREATE TABLE IF NOT EXISTS device_state_logs (
    id BIGSERIAL PRIMARY KEY,
    device_id BIGINT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    property_key VARCHAR(50) NOT NULL,
    old_value VARCHAR(255),
    new_value VARCHAR(255),
    change_source VARCHAR(20),
    operator_id BIGINT,
    scene_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_device_state_logs_device_id ON device_state_logs(device_id);
CREATE INDEX IF NOT EXISTS idx_device_state_logs_created_at ON device_state_logs(created_at DESC);
