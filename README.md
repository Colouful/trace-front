# Trace Pilot Frontend

这是从原项目中抽离出来的前端项目，所有前端功能（交互、样式、功能）都已完整移植。

## 项目结构

```
trace-pilot-frontend/
├── src/
│   ├── app/              # Next.js App Router 页面和路由
│   ├── components/       # React 组件
│   ├── lib/              # 工具函数和库
│   ├── hooks/            # React Hooks
│   ├── store/            # 状态管理（Zustand）
│   ├── styles/           # 样式文件
│   └── lang/             # 国际化文件
├── public/               # 静态资源
└── package.json          # 依赖配置
```

## 环境变量配置

创建 `.env` 文件（参考 `.env.example`）：

```env
# API配置 - 指向后端API地址
# 如果前后端在同一域名下，可以不配置（使用相对路径 /api）
# 如果前后端在不同域名，配置后端完整地址，例如：https://api.example.com
VITE_API_URL=
VITE_BASE_PATH=

# 应用配置
VITE_APP_NAME=Trace Pilot
VITE_APP_HOMEPAGE_URL=#

# 默认配置
VITE_DEFAULT_LOCALE=zh-CN
VITE_DEFAULT_THEME=light

# 版本信息
VITE_CURRENT_VERSION=0.0.1

# 可选配置
VITE_CLOUD_MODE=
VITE_CLOUD_URL=
VITE_DOCS_URL=#
VITE_REPO_URL=#
VITE_UPDATES_URL=
VITE_TELEMETRY_PIXEL=
```

### 应用名称配置

应用名称通过 `VITE_APP_NAME` 环境变量配置，默认值为 "Trace Pilot"。修改此变量可以自定义系统显示的应用名称。

## 安装依赖

```bash
pnpm install
# 或
npm install
# 或
yarn install
```

## 开发

```bash
pnpm dev
# 或
npm run dev
```

项目将在 http://localhost:3000 启动

## 构建

```bash
pnpm build
pnpm start
```

## 主要变更

1. **API调用**: 前端代码使用相对路径 `/api/*`，Next.js通过 `rewrites` 配置自动代理到后端服务器
2. **反向代理**: 在 `next.config.ts` 中配置了 `rewrites`，将 `/api/*` 请求代理到 `NEXT_PUBLIC_API_URL`
3. **环境变量**: 所有环境变量已更新为 `NEXT_PUBLIC_` 前缀，以便在客户端使用
4. **前后端分离**: 前端项目完全独立，不包含任何后端代码（API路由、数据库操作等）

## 功能完整性

✅ 所有前端组件已迁移
✅ 所有页面和路由已迁移
✅ 所有样式文件已迁移
✅ 所有国际化文件已迁移
✅ 所有静态资源已迁移
✅ API调用已更新为外部API地址

## 注意事项

1. 确保后端API服务已启动并可访问
2. 配置正确的 `NEXT_PUBLIC_API_URL` 环境变量
3. 确保后端API支持CORS，允许前端域名访问

