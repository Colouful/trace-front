# 前端项目迁移总结

## 迁移完成情况

✅ **已完成所有前端功能的迁移**

### 1. 项目结构
- ✅ Next.js 15 配置完成
- ✅ TypeScript 配置完成
- ✅ PostCSS 配置完成
- ✅ Biome 代码格式化配置完成

### 2. 代码迁移
- ✅ **组件目录** (`src/components/`) - 所有React组件已迁移
- ✅ **页面目录** (`src/app/`) - 所有页面和路由已迁移
  - `(main)/` - 主应用页面
  - `login/` - 登录页面
  - `logout/` - 登出页面
  - `share/` - 分享页面
  - `sso/` - SSO页面
- ✅ **工具库** (`src/lib/`) - 前端工具函数已迁移
- ✅ **Hooks** (`src/components/hooks/`) - 所有React Hooks已迁移
- ✅ **状态管理** (`src/store/`) - Zustand store已迁移
- ✅ **样式文件** (`src/styles/`) - CSS样式文件已迁移
- ✅ **国际化** (`src/lang/` 和 `public/intl/`) - 国际化文件已迁移
- ✅ **静态资源** (`public/`) - 所有静态资源已迁移
- ✅ **资源文件** (`src/assets/`) - SVG图标等资源已迁移

### 3. API调用更新
- ✅ 所有API调用已更新为使用 `NEXT_PUBLIC_API_URL` 环境变量
- ✅ `useApi` hook已更新，支持外部API地址配置
- ✅ 环境变量已统一更新为 `NEXT_PUBLIC_` 前缀

### 4. 类型定义
- ✅ 创建了独立的类型定义文件 (`src/types/models.ts`)
- ✅ 完全不依赖任何ORM或数据库相关库（如Prisma）
- ✅ 类型定义与后端API返回的数据结构匹配

### 5. 后端代码清理
- ✅ 移除了 `src/lib/load.ts`（包含后端数据库查询）
- ✅ 移除了所有对 `@/queries` 的直接引用
- ✅ 移除了所有对 `@/permissions` 的直接引用

## 主要变更

### 环境变量
所有环境变量已更新为 `NEXT_PUBLIC_` 前缀：
- `NEXT_PUBLIC_API_URL` - 后端API地址
- `NEXT_PUBLIC_BASE_PATH` - 基础路径
- `NEXT_PUBLIC_DEFAULT_LOCALE` - 默认语言
- `NEXT_PUBLIC_DEFAULT_THEME` - 默认主题
- `NEXT_PUBLIC_CURRENT_VERSION` - 当前版本
- `NEXT_PUBLIC_CLOUD_MODE` - 云模式
- `NEXT_PUBLIC_CLOUD_URL` - 云URL

### API调用方式
所有API调用现在通过 `useApi` hook进行，使用相对路径，Next.js会自动代理到后端：
```typescript
const { get, post, put, del } = useApi();
await get('/websites');  // 实际请求会被代理到 http://localhost:80/api/websites
await post('/websites', data);
```

**反向代理配置**：
- 前端代码使用相对路径：`/api/*`
- Next.js `rewrites` 配置会自动将请求代理到 `NEXT_PUBLIC_API_URL/api/*`
- 这样前端代码不需要知道后端的具体地址，便于开发和生产环境切换

## 使用说明

1. **安装依赖**
   ```bash
   pnpm install
   ```

2. **配置环境变量**
   创建 `.env.local` 文件：
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:80
   NEXT_PUBLIC_BASE_PATH=
   ```

3. **启动开发服务器**
   ```bash
   pnpm dev
   ```

4. **构建生产版本**
   ```bash
   pnpm build
   pnpm start
   ```

## 注意事项

1. **后端API必须支持CORS**，允许前端域名访问
2. **确保后端API地址正确配置**在环境变量中
3. **类型定义**：如果后端API返回的数据结构与类型定义不匹配，需要更新 `src/types/models.ts`
4. **认证**：确保后端API正确处理认证token（Bearer token）

## 未迁移的内容（后端相关）

以下内容属于后端，未迁移到前端项目：
- API路由 (`src/app/api/`)
- 数据库查询 (`src/queries/`)
- 数据库ORM相关代码（如Prisma客户端配置）
- 数据库迁移文件
- 后端工具函数（如 `lib/db.ts`, `lib/prisma.ts`, `lib/redis.ts` 等）

## 验证清单

- [ ] 所有页面可以正常访问
- [ ] API调用正常工作
- [ ] 样式和交互正常
- [ ] 国际化功能正常
- [ ] 认证流程正常
- [ ] 数据展示正常

## 后续工作建议

1. 测试所有功能是否正常工作
2. 根据实际API响应调整类型定义
3. 优化API调用错误处理
4. 添加API调用日志（开发环境）
5. 配置CI/CD流程

