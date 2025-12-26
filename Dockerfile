ARG NODE_IMAGE_VERSION="22.18.0-alpine"

FROM registry.100credit.cn/base/node:${NODE_IMAGE_VERSION}

# 安装系统依赖
RUN apk add --no-cache libc6-compat curl

# 创建用户和组
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# 设置工作目录
WORKDIR /opt/web

# 复制依赖文件
COPY package.json pnpm-lock.yaml ./

# 安装 pnpm
RUN npm install -g pnpm

# 安装项目依赖
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY . .
COPY docker/middleware.ts ./src

# 构建参数
ARG BASE_PATH
ARG PRISMA_VERSION="6.19.0"
ARG NODE_OPTIONS

# 设置环境变量
ENV NODE_ENV=production
ENV BASE_PATH=$BASE_PATH
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS=$NODE_OPTIONS
ENV DATABASE_URL="mysql://user:pass@localhost:3306/dummy"

# 构建项目
RUN npm run build-docker

# 安装运行时脚本依赖
RUN pnpm --allow-build='@prisma/engines' add npm-run-all dotenv chalk semver \
    prisma@${PRISMA_VERSION}

# 设置文件所有者
RUN chown -R nextjs:nodejs /opt/web

# 切换到非 root 用户
USER nextjs

# 暴露端口
EXPOSE 3000

# 运行时环境变量
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# 启动命令
CMD ["pnpm", "start-docker"]
