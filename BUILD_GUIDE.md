# 构建命令说明

## 构建命令对比

### `pnpm build` - 构建主应用

**用途：** 构建 Trace Pilot 主应用（React 应用）

**配置文件：** `vite.config.ts`

**构建产物：**
- `dist/index.html` - 主应用入口 HTML
- `dist/assets/` - 主应用的 JS、CSS 等资源文件
  - `index-*.js` - 主应用入口
  - `vendor-*.js` - 第三方依赖
  - `zen-vendor-*.js` - Zen UI 组件库
  - 各种页面和组件的代码分割文件
- `dist/script.js` - **原有的 umami 追踪脚本**（从 public/ 复制）
- 其他静态资源（图片、字体、国际化文件等）

**使用场景：**
- 部署 Trace Pilot 主应用
- 开发完成后构建生产版本

**示例：**
```bash
pnpm build
```

---

### `pnpm build:tracking` - 构建埋点监控脚本

**用途：** 构建独立的埋点监控脚本，供其他项目使用

**配置文件：** `vite.script.config.ts`

**构建产物：**
- `dist/tracking.js` - **独立的埋点监控脚本**（IIFE 格式，单个文件）

**特点：**
- 不依赖 React
- 单个文件，包含所有依赖
- 可以直接通过 script 标签引入
- 不会覆盖 `dist/script.js`（原有的 umami 脚本）
- 不会清空 `dist` 目录（`emptyOutDir: false`）

**使用场景：**
- 为其他项目提供埋点监控功能
- 更新埋点监控脚本

**示例：**
```bash
pnpm build:tracking
```

---

## 文件对比

| 文件 | 构建命令 | 大小 | 用途 | 功能 |
|------|---------|------|------|------|
| `dist/script.js` | `pnpm build` | ~2.6KB | umami 追踪 | 页面访问、事件追踪（原有功能） |
| `dist/tracking.js` | `pnpm build:tracking` | ~26KB | 埋点监控 | 输入框、按钮点击监控（新功能） |

## 构建流程

### 完整构建流程（主应用 + 埋点脚本）

```bash
# 1. 构建主应用
pnpm build

# 2. 构建埋点监控脚本
pnpm build:tracking

# 现在 dist 目录包含：
# - index.html（主应用）
# - assets/（主应用资源）
# - script.js（原有的 umami 追踪脚本）
# - tracking.js（新的埋点监控脚本）
```

### 只构建埋点脚本

```bash
# 只构建埋点监控脚本（不影响主应用）
pnpm build:tracking

# dist 目录会保留：
# - 之前构建的主应用文件
# - script.js（原有的）
# - tracking.js（新生成的）
```

## 注意事项

1. **`pnpm build`** 会清空 `dist` 目录（`emptyOutDir: true`），然后构建主应用
2. **`pnpm build:tracking`** 不会清空 `dist` 目录（`emptyOutDir: false`），只生成 `tracking.js`
3. 两个命令可以独立运行，互不影响
4. `dist/script.js` 是原有的 umami 追踪脚本，不会被覆盖
5. `dist/tracking.js` 是新的埋点监控脚本，功能不同

## 消费者项目使用

消费者项目只需要引入 `tracking.js`：

```html
<script 
  defer 
  src="http://localhost:3009/tracking.js" 
  data-report-url="http://localhost:3009/api/tracking"
></script>
```

不需要引入 `script.js`（除非需要原有的 umami 追踪功能）。

