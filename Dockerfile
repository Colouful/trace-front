FROM registry.100credit.cn/base/node:22.18.0-alpine

WORKDIR /opt/web

# 复制文件
COPY package.json pnpm-lock.yaml ./
COPY . .

# 安装 pnpm 和依赖
RUN npm install -g pnpm --registry=http://nodejs.100credit.cn
RUN pnpm install --registry=http://nodejs.100credit.cn --frozen-lockfile

# 设置构建时环境变量（prisma generate 需要 DATABASE_URL，但不需要真实连接）
ENV DATABASE_URL="mysql://user:pass@localhost:3306/dummy"

# 构建项目
RUN pnpm run build-docker

# 暴露端口
EXPOSE 3000

# 启动命令
CMD ["pnpm", "start"]
