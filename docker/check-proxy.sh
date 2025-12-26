#!/bin/sh
# 检查构建环境是否有代理或镜像源配置

echo "🔍 检查代理和镜像源配置..."
echo ""

# 检查环境变量中的代理配置
echo "📡 检查代理配置："
if [ -n "$HTTP_PROXY" ] || [ -n "$HTTPS_PROXY" ]; then
    echo "  ✅ 找到代理配置："
    [ -n "$HTTP_PROXY" ] && echo "    HTTP_PROXY=$HTTP_PROXY"
    [ -n "$HTTPS_PROXY" ] && echo "    HTTPS_PROXY=$HTTPS_PROXY"
    [ -n "$http_proxy" ] && echo "    http_proxy=$http_proxy"
    [ -n "$https_proxy" ] && echo "    https_proxy=$https_proxy"
else
    echo "  ❌ 未找到代理配置"
fi
echo ""

# 检查 npm/pnpm 代理配置
echo "📦 检查 npm/pnpm 代理配置："
if [ -f ".npmrc" ]; then
    echo "  ✅ 找到 .npmrc 文件"
    if grep -q "proxy" .npmrc || grep -q "https-proxy" .npmrc; then
        echo "  ✅ .npmrc 中包含代理配置："
        grep -E "proxy|https-proxy" .npmrc | sed 's/^/    /'
    else
        echo "  ❌ .npmrc 中未找到代理配置"
    fi
else
    echo "  ❌ 未找到 .npmrc 文件"
fi
echo ""

# 检查 Prisma 镜像源
echo "🔧 检查 Prisma 镜像源："
if [ -n "$PRISMA_ENGINES_MIRROR" ]; then
    echo "  ✅ 找到 Prisma 镜像源："
    echo "    PRISMA_ENGINES_MIRROR=$PRISMA_ENGINES_MIRROR"
else
    echo "  ❌ 未找到 Prisma 镜像源配置"
fi
echo ""

# 测试网络连接
echo "🌐 测试网络连接："
echo "  测试 binaries.prisma.sh..."
if curl -I --connect-timeout 5 https://binaries.prisma.sh 2>/dev/null | head -1 | grep -q "200\|301\|302"; then
    echo "  ✅ 可以访问 binaries.prisma.sh"
elif [ -n "$HTTP_PROXY" ] || [ -n "$HTTPS_PROXY" ]; then
    echo "  ⚠️  无法直接访问，但已配置代理，Prisma 可能会使用代理"
else
    echo "  ❌ 无法访问 binaries.prisma.sh，且未配置代理"
fi
echo ""

# 总结
echo "📋 总结："
if [ -n "$HTTP_PROXY" ] || [ -n "$HTTPS_PROXY" ] || [ -n "$PRISMA_ENGINES_MIRROR" ]; then
    echo "  ✅ 找到代理或镜像源配置，Prisma 应该可以下载二进制文件"
else
    echo "  ❌ 未找到代理或镜像源配置"
    echo "  💡 建议："
    echo "    1. 配置 HTTP_PROXY 和 HTTPS_PROXY 环境变量"
    echo "    2. 或配置 PRISMA_ENGINES_MIRROR 环境变量"
    echo "    3. 或在 .npmrc 中配置代理"
fi

