#!/bin/bash
# 直接部署脚本（不使用 Docker）

set -e

echo "🚀 开始直接部署 Umami（不使用 Docker）..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误: Node.js 未安装"
    echo "   请先安装 Node.js 22+: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 22 ]; then
    echo "❌ 错误: Node.js 版本过低（需要 22+）"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "📦 安装 pnpm..."
    npm install -g pnpm
fi

echo "✅ pnpm 版本: $(pnpm -v)"

# 检查 .env 文件
if [ ! -f ".env" ]; then
    echo "📝 创建 .env 文件..."
    if [ -f "env.staging.example" ]; then
        cp env.staging.example .env
        echo "⚠️  请编辑 .env 文件，填入数据库配置"
        echo "   特别是 DATABASE_URL 和 APP_SECRET"
        read -p "按 Enter 继续..."
    else
        echo "❌ 错误: env.staging.example 文件不存在"
        exit 1
    fi
fi

# 检查 DATABASE_URL 是否配置
if ! grep -q "DATABASE_URL=" .env || grep -q "数据库名" .env; then
    echo "❌ 错误: DATABASE_URL 未正确配置"
    echo "   请编辑 .env 文件，修改 DATABASE_URL"
    exit 1
fi

# 检查 APP_SECRET 是否配置
if grep -q "请替换为强随机字符串" .env; then
    echo "🔐 生成 APP_SECRET..."
    APP_SECRET=$(openssl rand -base64 32)
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/APP_SECRET=请替换为强随机字符串/APP_SECRET=$APP_SECRET/" .env
    else
        # Linux
        sed -i "s/APP_SECRET=请替换为强随机字符串/APP_SECRET=$APP_SECRET/" .env
    fi
    echo "✅ APP_SECRET 已生成"
fi

# 安装依赖
echo "📦 安装依赖..."
pnpm install --frozen-lockfile

# 构建项目
echo "🔨 构建项目..."
pnpm run build

echo ""
echo "✅ 构建完成！"
echo ""
echo "🚀 启动应用："
echo ""
echo "方式 1：直接启动（前台运行，用于测试）"
echo "  pnpm run start"
echo ""
echo "方式 2：使用 PM2（推荐，后台运行）"
echo "  npm install -g pm2"
echo "  pm2 start npm --name 'umami' -- run start"
echo "  pm2 logs umami"
echo ""
echo "方式 3：使用 systemd（系统服务）"
echo "  参考 DEPLOY_STAGING.md 中的 systemd 配置"
echo ""

