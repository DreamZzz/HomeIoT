#!/bin/bash

# 启动Spring Boot应用并按环境加载配置
# 使用方法: ./start.sh [local|prod]

set -e

cd "$(dirname "$0")"

echo "同步接口契约模型..."
node ../scripts/generate-contract-models.mjs

APP_ENV="${1:-local}"
ENV_FILE=".env.${APP_ENV}"

if [ -f "$ENV_FILE" ]; then
    echo "检测到 ${ENV_FILE} 文件，加载 ${APP_ENV} 环境变量..."
    set -a
    # shellcheck disable=SC1090
    . "./${ENV_FILE}"
    set +a
elif [ -f .env ]; then
    echo "未找到 ${ENV_FILE}，回退加载 .env ..."
    set -a
    # shellcheck disable=SC1091
    . ./.env
    set +a
else
    echo "未找到环境文件，将使用默认配置启动"
fi

export SPRING_PROFILES_ACTIVE="${SPRING_PROFILES_ACTIVE:-$APP_ENV}"

apply_local_schema_baseline() {
    if [ "${APP_ENV}" != "local" ]; then
        return 0
    fi

    if ! command -v psql >/dev/null 2>&1; then
        echo "未检测到 psql，跳过本地 schema 基线应用"
        return 0
    fi

    local datasource_url datasource_user datasource_password jdbc_target host_port db_host db_port db_name

    datasource_url="${SPRING_DATASOURCE_URL:-jdbc:postgresql://localhost:5432/homeiot_db}"
    datasource_user="${SPRING_DATASOURCE_USERNAME:-app_user}"
    datasource_password="${SPRING_DATASOURCE_PASSWORD:-secure_password_123}"

    if [[ "$datasource_url" != jdbc:postgresql://* ]]; then
        echo "当前数据源不是 PostgreSQL JDBC URL，跳过本地 schema 基线应用"
        return 0
    fi

    jdbc_target="${datasource_url#jdbc:postgresql://}"
    host_port="${jdbc_target%%/*}"
    db_name="${jdbc_target#*/}"
    db_host="${host_port%%:*}"
    db_port="${host_port##*:}"

    if [ "$db_host" = "$host_port" ]; then
        db_port="5432"
    fi

    echo "应用本地 schema 基线..."
    if ! PGPASSWORD="$datasource_password" psql \
        -v ON_ERROR_STOP=1 \
        -h "$db_host" \
        -p "$db_port" \
        -U "$datasource_user" \
        -d "$db_name" \
        -f sql/bootstrap.sql >/tmp/homeiot-backend-bootstrap.log 2>&1; then
        echo "本地 schema 基线应用失败，日志见 /tmp/homeiot-backend-bootstrap.log"
        tail -20 /tmp/homeiot-backend-bootstrap.log 2>/dev/null || true
        exit 1
    fi
}

echo "启动Spring Boot应用..."
echo "当前环境: ${SPRING_PROFILES_ACTIVE}"
if [ -n "$ALIYUN_OSS_ACCESS_KEY_ID" ] && [ -n "$ALIYUN_OSS_ACCESS_KEY_SECRET" ]; then
    echo "使用的OSS Bucket: ${ALIYUN_OSS_BUCKET_NAME:-ai-workspace-template-artifacts}"
    echo "Endpoint: ${ALIYUN_OSS_ENDPOINT:-oss-cn-hangzhou.aliyuncs.com}"
else
    echo "未配置 OSS 凭据，将使用本地文件存储"
fi

apply_local_schema_baseline

# 启动Spring Boot应用
mvn spring-boot:run -DskipTests
