# 消费者项目使用指南

## 概述

本文档说明如何在消费者项目中使用 Trace Pilot 的埋点监控功能。

## 第一步：构建 tracking.js

在 Trace Pilot 项目中运行：

```bash
cd /path/to/trace-pilot-front
npm run build:tracking
# 或
pnpm build:tracking
```

构建完成后，`tracking.js` 会生成在 `dist/tracking.js`。

> ⚠️ **注意**：文件名是 `tracking.js`，不是 `script.js`，避免覆盖项目原有的 `script.js` 文件。

## 第二步：部署 tracking.js

将 `dist/tracking.js` 部署到可访问的服务器（例如：`http://localhost:3009/tracking.js`）。

## 第三步：在消费者项目中引入

### 方式1：自动初始化（推荐）

在消费者项目的 `index.html` 中添加：

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>消费者项目</title>
</head>
<body>
  <!-- 其他内容 -->
  
  <!-- 引入埋点脚本（自动初始化） -->
  <script 
    defer 
    src="http://localhost:3009/tracking.js" 
    data-website-id="your-website-id"
    data-report-url="http://localhost:3009/api/tracking"
  ></script>
</body>
</html>
```

**script 标签属性说明：**

| 属性 | 说明 | 是否必需 | 示例 |
|------|------|---------|------|
| `data-website-id` | 网站ID，用于标识不同的网站，会传递给 `init()` 方法的 `appid` 参数。如果不提供，默认使用 `"default-app"` | 可选 | `data-website-id="db3207c4-4a6f-4f9f-a3b6-5b3d61b02b88"` |
| `data-host-url` | 主机URL，如果设置了会自动生成 report-url | 可选 | `data-host-url="http://localhost:3009"` |
| `data-report-url` | 上报URL，埋点数据上报的接口地址 | **必需**（如果设置了 host-url 则自动生成） | `data-report-url="http://localhost:3009/api/tracking"` |
| `data-enabled` | 是否启用，默认为 true | 可选 | `data-enabled="false"` 可禁用 |

**自动初始化规则：**
- 如果配置了 `data-report-url` 或 `data-host-url`，脚本会在 DOM 加载完成后自动初始化
- `data-website-id` 会被读取并传递给 `window.umamiTrace.init()` 方法的 `appid` 参数
- 如果没有提供 `data-website-id`，会自动使用 `"default-app"` 作为默认值
- 无需手动调用任何代码
- **注意**：新模块挂载在 `window.umamiTrace`，不会覆盖原有的 `window.umami`

**`data-website-id` 的处理流程：**
1. 脚本会自动从 script 标签读取 `data-website-id` 属性
2. 读取到的值会传递给 `window.umamiTrace.init({ appid: ... })` 方法
3. 如果没有提供，会使用默认值 `"default-app"`
4. 这个 `appid` 会用于标识不同的应用/网站，出现在所有上报数据中

### 方式2：手动初始化

如果不想自动初始化，可以手动调用：

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>消费者项目</title>
</head>
<body>
  <!-- 其他内容 -->
  
  <!-- 引入埋点脚本（不自动初始化） -->
  <script defer src="http://localhost:3009/tracking.js"></script>
  
  <!-- 手动初始化 -->
  <script>
  window.addEventListener('load', function() {
    if (window.umamiTrace) {
      window.umamiTrace.init({
        appid: 'your-app-id',
        pageId: window.location.pathname,
        path: window.location.pathname,
        url: 'http://localhost:3009/api/tracking',
        zuid: 'user-id-123', // 可选：用户ID
      });
    }
  });
  </script>
</body>
</html>
```

## 第四步：在 HTML 中使用埋点

### 输入框监控

输入框需要被带有 `data-zybd` 属性且包含 `aci` 的元素包裹：

```html
<!-- 方式1：在父元素上添加 data-zybd -->
<div data-zybd="aci_username">
  <label>用户名：</label>
  <input type="text" placeholder="请输入用户名" />
</div>

<div data-zybd="aci_password">
  <label>密码：</label>
  <input type="password" placeholder="请输入密码" />
</div>

<div data-zybd="aci_email">
  <label>邮箱：</label>
  <input type="email" placeholder="请输入邮箱" />
</div>

<!-- 方式2：直接在输入框上添加 data-zybd（如果父元素就是上报节点） -->
<input type="text" data-zybd="aci_username" placeholder="用户名" />
```

**支持的输入框类型：**
- `text`
- `tel`
- `password`
- `email`
- `number`
- `search`
- `url`

### 按钮监控

按钮需要带有 `data-zybd` 属性且包含 `acb`：

```html
<!-- 方式1：直接在按钮上添加 data-zybd -->
<button data-zybd="acb_submit">提交</button>
<button data-zybd="acb_cancel">取消</button>
<button data-zybd="acb_reset">重置</button>

<!-- 方式2：在按钮的父元素上添加 data-zybd -->
<div data-zybd="acb_login">
  <button>登录</button>
</div>

<!-- 方式3：input 类型的按钮 -->
<input type="submit" data-zybd="acb_submit" value="提交" />
```

## 完整示例

### 示例1：登录页面

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>登录页面</title>
</head>
<body>
  <h1>用户登录</h1>
  
  <form id="loginForm">
    <!-- 输入框监控 -->
    <div data-zybd="aci_username">
      <label>用户名：</label>
      <input type="text" name="username" placeholder="请输入用户名" required />
    </div>
    
    <div data-zybd="aci_password">
      <label>密码：</label>
      <input type="password" name="password" placeholder="请输入密码" required />
    </div>
    
    <!-- 按钮监控 -->
    <button type="submit" data-zybd="acb_login">登录</button>
    <button type="button" data-zybd="acb_register">注册</button>
  </form>
  
  <!-- 引入埋点脚本 -->
  <script 
    defer 
    src="http://localhost:3009/tracking.js" 
    data-website-id="login-page"
    data-report-url="http://localhost:3009/api/tracking"
  ></script>
</body>
</html>
```

### 示例2：表单页面

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>用户注册</title>
</head>
<body>
  <h1>用户注册</h1>
  
  <form id="registerForm">
    <div data-zybd="aci_username">
      <label>用户名：</label>
      <input type="text" name="username" required />
    </div>
    
    <div data-zybd="aci_email">
      <label>邮箱：</label>
      <input type="email" name="email" required />
    </div>
    
    <div data-zybd="aci_phone">
      <label>手机号：</label>
      <input type="tel" name="phone" required />
    </div>
    
    <div data-zybd="aci_password">
      <label>密码：</label>
      <input type="password" name="password" required />
    </div>
    
    <button type="submit" data-zybd="acb_submit">提交</button>
    <button type="button" data-zybd="acb_cancel">取消</button>
  </form>
  
  <!-- 引入埋点脚本 -->
  <script 
    defer 
    src="http://localhost:3009/tracking.js" 
    data-website-id="register-page"
    data-report-url="http://localhost:3009/api/tracking"
  ></script>
</body>
</html>
```

### 示例3：React/Vue 项目中使用

#### React 项目

```tsx
// App.tsx
import { useEffect } from 'react';

function App() {
  useEffect(() => {
    // 动态加载 tracking.js
    const script = document.createElement('script');
    script.src = 'http://localhost:3009/tracking.js';
    script.setAttribute('data-website-id', 'react-app');
    script.setAttribute('data-report-url', 'http://localhost:3009/api/tracking');
    script.defer = true;
    document.body.appendChild(script);
    
    return () => {
      // 清理
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div>
      {/* 输入框监控 */}
      <div data-zybd="aci_search">
        <input type="text" placeholder="搜索..." />
      </div>
      
      {/* 按钮监控 */}
      <button data-zybd="acb_search">搜索</button>
    </div>
  );
}
```

#### Vue 项目

```vue
<template>
  <div>
    <!-- 输入框监控 -->
    <div data-zybd="aci_search">
      <input type="text" v-model="searchText" placeholder="搜索..." />
    </div>
    
    <!-- 按钮监控 -->
    <button data-zybd="acb_search" @click="handleSearch">搜索</button>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';

let script = null;

onMounted(() => {
  // 动态加载 tracking.js
  script = document.createElement('script');
  script.src = 'http://localhost:3009/tracking.js';
  script.setAttribute('data-website-id', 'vue-app');
  script.setAttribute('data-report-url', 'http://localhost:3009/api/tracking');
  script.defer = true;
  document.body.appendChild(script);
});

onUnmounted(() => {
  // 清理
  if (script) {
    document.body.removeChild(script);
  }
});
</script>
```

## API 参考

### window.umamiTrace.init(config)

手动初始化埋点监控。

**参数：**
```typescript
{
  appid: string;        // 应用ID（必需），对应 script 标签的 data-website-id
  pageId: string;       // 页面ID（必需）
  path: string;         // 页面路径（必需）
  url: string;          // 上报URL（必需），对应 script 标签的 data-report-url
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

**注意：**
- 如果使用 script 标签自动初始化，`appid` 会自动从 `data-website-id` 读取
- 如果没有提供 `data-website-id`，会自动使用 `"default-app"` 作为默认值
- 如果手动调用 `init()`，需要手动传入 `appid` 参数

**示例：**
```javascript
window.umamiTrace.init({
  appid: 'my-app',
  pageId: '/home',
  path: '/home',
  url: 'http://localhost:3009/api/tracking',
  zuid: 'user-123',
  success: (data) => {
    console.log('上报成功:', data);
  },
  error: (error) => {
    console.error('上报失败:', error);
  },
});
```

### window.umamiTrace.flush()

手动触发上报。

**示例：**
```javascript
// 页面卸载前手动上报
window.addEventListener('beforeunload', () => {
  window.umamiTrace.flush();
});
```

### window.umamiTrace.setConfig(config)

设置模块配置。

**示例：**
```javascript
window.umamiTrace.setConfig({
  reportUrl: 'https://new-api.com/tracking',
  tracking: {
    enabledInput: true,
    enabledButton: true,
  },
});
```

### window.umamiTrace.getConfig()

获取当前配置。

**示例：**
```javascript
const config = window.umamiTrace.getConfig();
console.log('当前配置:', config);
```

### window.umamiTrace.destroy()

销毁模块，清理所有资源。

**示例：**
```javascript
// 单页应用中路由切换时
window.umamiTrace.destroy();
```

## 调试

### 查看控制台日志

脚本会在浏览器控制台输出详细的日志信息：

- `[埋点监控] 已自动初始化` - 自动初始化成功
- `[按钮追踪] 检测到按钮点击` - 按钮点击事件
- `[上报] 开始处理输入框数据` - 输入框数据上报
- `[重试队列]` - 重试队列相关日志

### 调试 API

```javascript
// 查看当前配置
console.log(window.umamiTrace.getConfig());

// 查看重试队列
console.log(window.umamiTrace.getRetryQueue());

// 设置调试回调
window.umamiTrace.setDebug(function(data) {
  console.log('上报数据:', data);
});

// 手动触发上报
window.umamiTrace.flush();
```

## 注意事项

1. **元素标识规则**：
   - 输入框：`data-zybd` 属性值必须包含 `aci`（如 `aci_username`）
   - 按钮：`data-zybd` 属性值必须包含 `acb`（如 `acb_submit`）

2. **上报URL配置**：
   - 确保上报接口支持 CORS，允许跨域请求
   - 如果设置了 `data-host-url`，会自动生成 `report-url` 为 `${host-url}/api/tracking`

3. **自动初始化**：
   - 如果 script 标签配置了 `data-report-url` 或 `data-host-url`，脚本会自动初始化
   - 自动初始化会在 DOM 加载完成后执行

4. **手动初始化**：
   - 如果 script 标签没有配置自动初始化，可以手动调用 `window.umamiTrace.init()`
   - 建议在 `window.addEventListener('load')` 中调用，确保脚本已加载

5. **页面卸载保护**：
   - 脚本会自动在页面卸载时使用 `sendBeacon` 上报数据，确保数据不丢失

6. **单页应用（SPA）**：
   - 路由切换时，可以调用 `window.umamiTrace.flush()` 手动上报
   - 或者重新调用 `window.umamiTrace.init()` 更新 `pageId` 和 `path`

## 常见问题

### Q: 脚本加载后没有自动初始化？

A: 检查以下几点：
1. script 标签是否配置了 `data-report-url` 或 `data-host-url`
2. 浏览器控制台是否有错误信息
3. 上报URL是否正确且可访问

### Q: 输入框或按钮没有被监控？

A: 检查以下几点：
1. 元素是否有正确的 `data-zybd` 属性
2. 输入框的 `data-zybd` 是否包含 `aci`
3. 按钮的 `data-zybd` 是否包含 `acb`
4. 是否已调用 `window.umamiTrace.init()` 初始化

### Q: 数据没有上报？

A: 检查以下几点：
1. 上报URL是否正确
2. 上报接口是否支持 CORS
3. 浏览器控制台是否有错误信息
4. 网络请求是否成功（查看 Network 面板）

### Q: 如何在单页应用中使用？

A: 在路由切换时更新配置：

```javascript
// React Router 示例
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function App() {
  const location = useLocation();
  
  useEffect(() => {
    if (window.umamiTrace) {
      window.umamiTrace.init({
        appid: 'my-app',
        pageId: location.pathname,
        path: location.pathname,
        url: 'http://localhost:3009/api/tracking',
      });
    }
  }, [location.pathname]);
  
  return <div>...</div>;
}
```

## 技术支持

如有问题，请查看：
- 详细文档：`src/lib/tracking/README.md`
- 使用说明：`src/lib/tracking/USAGE.md`

