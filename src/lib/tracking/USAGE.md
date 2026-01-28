# 埋点监控使用说明（Trace Pilot 项目内部）

## 项目说明

当前项目是一个 **Trace Pilot 数据分析平台**，现在集成了**埋点监控功能**，可以让其他项目通过引入 `script.js` 来使用埋点功能。

> 📖 **消费者项目使用指南**：请查看 [CONSUMER_GUIDE.md](./CONSUMER_GUIDE.md) 了解如何在其他项目中使用此功能。

## 构建 tracking.js

运行以下命令构建独立的 `tracking.js` 文件：

```bash
npm run build:tracking
# 或
pnpm build:tracking
```

构建完成后，`tracking.js` 会生成在 `dist/tracking.js`。

> ⚠️ **注意**：文件名是 `tracking.js`，不是 `script.js`，避免覆盖项目原有的 `script.js` 文件。

## 其他项目如何使用

### 方式1：通过 script 标签自动初始化（推荐）

在其他项目的 `index.html` 中引入：

```html
<script 
  defer 
  src="http://localhost:3009/tracking.js" 
  data-website-id="db3207c4-4a6f-4f9f-a3b6-5b3d61b02b88"
  data-host-url="http://localhost:3009"
  data-report-url="http://localhost:3009/api/tracking"
></script>
```

**script 标签属性说明：**
- `data-website-id`: 网站ID（可选，用于标识不同的网站）
- `data-host-url`: 主机URL（可选，如果设置了会自动生成 report-url）
- `data-report-url`: 上报URL（可选，不设置时使用 reportFunction / Umami 上报）
- `data-enabled`: 是否启用（可选，默认为 true，设置为 "false" 可禁用）

**自动初始化：**
- 如果 script 标签配置了 `data-website-id` / `data-report-url` / `data-host-url` / `data-open-router`，脚本会自动初始化
- 初始化后，会自动开始监控输入框和按钮点击事件

### 方式2：手动初始化

如果不想自动初始化，可以手动调用：

```html
<script defer src="http://localhost:3009/tracking.js"></script>
<script>
  // 等待脚本加载完成
  window.addEventListener('load', function() {
    if (window.umamiTrace) {
      window.umamiTrace.init({
        appid: 'your-app-id',
        pageId: window.location.pathname,
        path: window.location.pathname,
        url: 'http://localhost:3009/api/tracking',
        zuid: 'user-id-123', // 可选
      });
    }
  });
</script>
```

## HTML 中使用埋点

### 输入框监控

输入框需要被带有 `data-zybd` 属性且包含 `aci` 的元素包裹：

```html
<!-- 方式1：在父元素上添加 data-zybd -->
<div data-zybd="aci_username">
  <input type="text" placeholder="用户名" />
</div>

<!-- 方式2：直接在输入框上添加 data-zybd -->
<input type="text" data-zybd="aci_username" placeholder="用户名" />
```

### 按钮监控

按钮需要带有 `data-zybd` 属性且包含 `acb`：

```html
<!-- 方式1：直接在按钮上添加 data-zybd -->
<button data-zybd="acb_submit">提交</button>

<!-- 方式2：在按钮的父元素上添加 data-zybd -->
<div data-zybd="acb_cancel">
  <button>取消</button>
</div>
```

## API 说明

**注意**：新模块挂载在 `window.umamiTrace`，不会覆盖原有的 `window.umami`。

### window.umamiTrace.init(config)

初始化埋点监控。

**参数：**
```typescript
{
  appid: string;        // 应用ID（必需）
  pageId: string;       // 页面ID（必需）
  path: string;         // 页面路径（必需）
  url: string;          // 上报URL（必需）
  zuid?: string;        // 用户ID（可选）
  userGid?: string;     // 用户组ID（可选）
  district?: string;    // 区域代码（可选）
  appver?: string;      // 应用版本（可选）
  ch?: string;          // 渠道（可选）
  reportFunction?: Function;  // 自定义上报方法（可选）
  success?: Function;   // 成功回调（可选）
  error?: Function;     // 失败回调（可选）
}
```

### window.umamiTrace.flush()

手动触发上报。

### window.umamiTrace.setConfig(config)

设置模块配置。

### window.umamiTrace.getConfig()

获取当前配置。

### window.umamiTrace.destroy()

销毁模块，清理所有资源。

## 完整示例

```html
<!DOCTYPE html>
<html>
<head>
  <title>测试页面</title>
</head>
<body>
  <h1>埋点测试页面</h1>

  <!-- 引入埋点脚本 -->
  <script 
    defer 
    src="http://localhost:3009/tracking.js" 
    data-website-id="test-website"
    data-report-url="http://localhost:3009/api/tracking"
    data-open-router="true"
  ></script>

  <!-- 输入框示例 -->
  <div data-zybd="aci_username">
    <label>用户名：</label>
    <input type="text" placeholder="请输入用户名" />
  </div>

  <div data-zybd="aci_password">
    <label>密码：</label>
    <input type="password" placeholder="请输入密码" />
  </div>

  <!-- 按钮示例 -->
  <button data-zybd="acb_login">登录</button>
  <button data-zybd="acb_register">注册</button>

  <script>
    // 可选：手动初始化（如果 script 标签没有配置自动初始化）
    window.addEventListener('load', function() {
      if (window.umamiTrace) {
        window.umamiTrace.init({
          appid: 'test-app',
          pageId: window.location.pathname,
          path: window.location.pathname,
          url: 'http://localhost:3009/api/tracking',
        });
      }
    });
  </script>
</body>
</html>
```

## 注意事项

1. **元素标识规则**：
   - 输入框：`data-zybd` 属性值需包含 `aci`（如 `aci_username`）
   - 按钮：`data-zybd` 属性值需包含 `acb`（如 `acb_submit`）
2. **默认上报方式**：
   - 未设置 `data-report-url` / `data-host-url` 时，默认使用 `reportFunction`（内置为 Umami）

2. **上报URL**：确保上报接口支持 CORS，允许跨域请求

3. **自动初始化**：如果 script 标签配置了 `data-report-url` 或 `data-host-url`，脚本会自动初始化，无需手动调用 `init()`

4. **手动初始化**：如果 script 标签没有配置自动初始化，可以手动调用 `window.umamiTrace.init()` 进行初始化

5. **命名空间**：新模块挂载在 `window.umamiTrace`，不会覆盖原有的 `window.umami`（包含 `track` 和 `identify` 方法）

5. **页面卸载保护**：脚本会自动在页面卸载时使用 `sendBeacon` 上报数据，确保数据不丢失

## 开发调试

在开发环境中，可以通过浏览器控制台查看埋点日志：

```javascript
// 查看当前配置
window.umamiTrace.getConfig()

// 查看重试队列
window.umamiTrace.getRetryQueue()

// 手动触发上报
window.umamiTrace.flush()

// 设置调试回调
window.umamiTrace.setDebug(function(data) {
  console.log('上报数据:', data);
});
```

