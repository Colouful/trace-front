FROM registry.100credit.cn/base/node:22.18.0-alpine

# 安装系统依赖（Prisma 需要）
RUN apk add --no-cache libc6-compat curl

WORKDIR /opt/web

# 复制文件
COPY package.json pnpm-lock.yaml ./
COPY . .

# 安装 pnpm 和依赖
RUN npm install -g pnpm --registry=http://nodejs.100credit.cn
RUN pnpm install --registry=http://nodejs.100credit.cn --frozen-lockfile

# 构建项目
RUN pnpm run build-docker

# 暴露端口
EXPOSE 3000

# 启动命令
CMD ["pnpm", "start"]
