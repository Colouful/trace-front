# 开发服务器配置说明

## 问题

在开发环境中，`tracking.js` 文件构建后位于 `dist/` 目录，但 Vite 开发服务器默认只提供 `public/` 目录下的静态文件。

## 解决方案

### 方案1：自动复制到 public 目录（推荐）

构建脚本已自动配置，运行构建命令后会自动将 `tracking.js` 复制到 `public/` 目录：

```bash
pnpm build:tracking
# 或
pnpm build
```

这样开发服务器就可以直接访问 `http://localhost:3009/tracking.js` 了。

### 方案2：手动复制

如果构建脚本没有自动复制，可以手动复制：

```bash
cp dist/tracking.js public/tracking.js
```

### 方案3：使用构建后的文件

如果使用生产构建，可以直接访问 `dist/tracking.js`：

```bash
# 构建
pnpm build

# 预览（会提供 dist 目录）
pnpm preview
```

然后访问：`http://localhost:4173/tracking.js`（preview 默认端口）

## 开发环境使用

### 方式1：自动构建（推荐）

直接运行开发命令，如果 `public/tracking.js` 不存在会自动构建：

```bash
pnpm dev
```

### 方式2：手动构建

如果需要先构建 tracking.js：

```bash
# 构建 tracking.js
pnpm build:tracking

# 启动开发服务器
pnpm dev
```

### 步骤3：在消费者项目中引入

```html
<script 
  defer 
  src="http://localhost:3009/tracking.js" 
  data-website-id="db3207c4-4a6f-4f9f-a3b6-5b3d61b02b88"
  data-report-url="http://localhost:3009/api/tracking"
></script>
```

## 注意事项

1. **开发环境**：`tracking.js` 需要放在 `public/` 目录下才能被开发服务器访问
2. **生产环境**：`tracking.js` 在 `dist/` 目录下，需要部署到服务器
3. **自动复制**：构建脚本会自动将 `dist/tracking.js` 复制到 `public/tracking.js`，方便开发测试

## 文件位置

- **构建输出**：`dist/tracking.js`（生产环境）
- **开发访问**：`public/tracking.js`（开发环境，自动复制）
- **原有脚本**：`public/script.js`（原有的 umami 追踪脚本）

