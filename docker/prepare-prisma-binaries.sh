#!/bin/bash
# 在本地运行此脚本，生成 Linux 版本的 Prisma 二进制文件
# 然后将文件提交到代码库，这样构建时就不需要下载了

set -e

echo "📦 准备 Prisma 二进制文件..."

# 确保已安装依赖
if [ ! -d "node_modules" ]; then
    echo "安装依赖..."
    pnpm install
fi

# 生成 Prisma Client（会下载 Linux 版本的二进制文件）
echo "生成 Prisma Client..."
DATABASE_URL="mysql://user:pass@localhost:3306/dummy" pnpm run build-db-client

# 创建目标目录
BINARIES_DIR="docker/prisma-binaries/linux-musl-openssl-3.0.x"
mkdir -p "${BINARIES_DIR}"

# 查找并复制二进制文件
echo "查找二进制文件..."

# Prisma 二进制文件通常在 node_modules/.prisma/client/ 或 node_modules/@prisma/engines/
if [ -d "node_modules/.prisma/client" ]; then
    echo "复制 query engine..."
    find node_modules/.prisma/client -name "*query_engine*linux-musl*" -exec cp {} "${BINARIES_DIR}/" \; 2>/dev/null || true
    find node_modules/.prisma/client -name "*schema-engine*linux-musl*" -exec cp {} "${BINARIES_DIR}/" \; 2>/dev/null || true
fi

if [ -d "node_modules/@prisma/engines" ]; then
    echo "从 @prisma/engines 复制..."
    find node_modules/@prisma/engines -name "*query_engine*linux-musl*" -exec cp {} "${BINARIES_DIR}/" \; 2>/dev/null || true
    find node_modules/@prisma/engines -name "*schema-engine*linux-musl*" -exec cp {} "${BINARIES_DIR}/" \; 2>/dev/null || true
fi

# 检查是否找到文件
if [ -z "$(ls -A ${BINARIES_DIR} 2>/dev/null)" ]; then
    echo "⚠️  未找到二进制文件，可能需要手动查找"
    echo "请检查 node_modules/.prisma/client/ 目录"
else
    echo "✅ 二进制文件已复制到 ${BINARIES_DIR}"
    ls -lh "${BINARIES_DIR}"
fi

