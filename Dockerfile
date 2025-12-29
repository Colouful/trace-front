FROM registry.100credit.cn/base/node:22.18.0-alpine

WORKDIR /opt/web

# 复制文件
COPY package.json pnpm-lock.yaml ./
COPY . .

# 安装 pnpm 和依赖
RUN npm install -g pnpm --registry=http://nodejs.100credit.cn
RUN pnpm install --registry=http://nodejs.100credit.cn --frozen-lockfile

# 构建项目（跳过 prisma generate，使用已提交的生成代码）
RUN pnpm run build-docker

# 暴露端口
EXPOSE 80

# 启动命令（使用 start-env 以支持环境变量配置端口）
CMD ["pnpm", "start-env"]
