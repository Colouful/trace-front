#!/bin/bash
# 预发环境部署脚本

set -e

echo "🚀 开始部署到预发环境..."

# 检查 .env.staging 文件是否存在
if [ ! -f ".env.staging" ]; then
    echo "❌ 错误: .env.staging 文件不存在"
    echo "请先复制 env.staging.example 为 .env.staging 并修改配置"
    exit 1
fi

# 检查 DATABASE_URL 是否配置
if ! grep -q "DATABASE_URL=" .env.staging || grep -q "数据库名" .env.staging; then
    echo "❌ 错误: DATABASE_URL 未正确配置"
    echo "请修改 .env.staging 文件中的 DATABASE_URL，替换'数据库名'为实际数据库名"
    exit 1
fi

# 检查 APP_SECRET 是否配置
if grep -q "请替换为强随机字符串" .env.staging; then
    echo "⚠️  警告: APP_SECRET 未配置，正在生成..."
    APP_SECRET=$(openssl rand -base64 32)
    sed -i.bak "s/APP_SECRET=请替换为强随机字符串/APP_SECRET=$APP_SECRET/" .env.staging
    echo "✅ APP_SECRET 已生成: $APP_SECRET"
fi

echo "📦 开始构建 Docker 镜像..."
docker build -t umami:staging .

echo "🛑 停止旧容器（如果存在）..."
docker stop umami-staging 2>/dev/null || true
docker rm umami-staging 2>/dev/null || true

echo "🚀 启动新容器..."
docker run -d \
  --name umami-staging \
  -p 3000:3000 \
  --env-file .env.staging \
  --restart unless-stopped \
  umami:staging

echo "⏳ 等待应用启动..."
sleep 5

echo "🔍 检查应用状态..."
if curl -f http://localhost:3000/api/heartbeat > /dev/null 2>&1; then
    echo "✅ 应用启动成功！"
    echo "📍 访问地址: http://$(hostname -I | awk '{print $1}'):3000"
else
    echo "❌ 应用启动失败，查看日志："
    docker logs umami-staging
    exit 1
fi

echo "📋 查看容器日志："
docker logs umami-staging --tail 20

echo ""
echo "✅ 部署完成！"
echo ""
echo "常用命令："
echo "  查看日志: docker logs -f umami-staging"
echo "  停止服务: docker stop umami-staging"
echo "  重启服务: docker restart umami-staging"

