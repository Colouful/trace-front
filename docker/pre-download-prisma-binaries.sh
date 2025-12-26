#!/bin/sh
# 预先下载 Prisma 二进制文件的脚本
# 在构建时，如果网络可用，预先下载二进制文件

set -e

# 检查是否有 curl 或 wget
if command -v curl >/dev/null 2>&1; then
    DOWNLOAD_CMD="curl -L -f --connect-timeout 10"
elif command -v wget >/dev/null 2>&1; then
    DOWNLOAD_CMD="wget --timeout=10 -q -O"
else
    echo "⚠️  未找到 curl 或 wget，跳过预下载"
    exit 0
fi

ENGINES_VERSION="7.1.1-3.c2990dca591cba766e3b7ef5d9e8a84796e47ab7"
PLATFORM="linux-musl-openssl-3.0.x"
BASE_URL="https://binaries.prisma.sh/all_commits/${ENGINES_VERSION}/${PLATFORM}"

# 需要下载的文件
FILES="libquery_engine.so.node.gz libquery_engine.so.node.gz.sha256 schema-engine.gz schema-engine.gz.sha256"

echo "📥 尝试预先下载 Prisma 二进制文件..."

# 创建目录
mkdir -p node_modules/.prisma/client

# 尝试下载每个文件
for file in $FILES; do
    url="${BASE_URL}/${file}"
    dest="node_modules/.prisma/client/${file}"
    
    echo "下载: ${file}"
    if $DOWNLOAD_CMD "${dest}" "${url}" 2>/dev/null; then
        echo "✅ 成功: ${file}"
        
        # 如果是 .gz 文件，解压
        if echo "${file}" | grep -q "\.gz$" && ! echo "${file}" | grep -q "\.sha256$"; then
            echo "解压: ${file}"
            gunzip -f "${dest}" 2>/dev/null || true
        fi
    else
        echo "⚠️  失败: ${file}，Prisma 将尝试自动下载"
    fi
done

echo "✅ 预下载完成"

