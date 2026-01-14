# 埋点监控模块

独立的输入框和按钮行为追踪模块，采用事件委托机制，完全解耦，无需修改业务代码。

## 特性

- ✅ **完全解耦**：通过 `data-zybd` 属性标识需要追踪的元素，无需修改业务代码
- ✅ **事件委托**：在 `document.body` 上统一监听事件，性能优异
- ✅ **输入框监控**：自动监听 `input`、`focus`、`blur` 事件，记录输入行为
- ✅ **按钮监控**：自动监听按钮点击事件
- ✅ **自动上报**：输入框在 `blur` 时自动上报，按钮点击立即上报
- ✅ **页面卸载保护**：页面卸载时使用 `sendBeacon` 确保数据不丢失
- ✅ **TypeScript 支持**：完整的类型定义
- ✅ **React Hook**：提供 `useTracking` Hook 方便使用

## 快速开始

### 1. 环境变量配置

在 `.env` 文件中配置：

```env
# 是否启用埋点监控
VITE_TRACKING_ENABLED=true

# 应用ID
VITE_TRACKING_APPID=your-app-id

# 上报URL
VITE_TRACKING_REPORT_URL=https://your-api.com/report

# 是否启用输入框监控（可选，默认 true）
VITE_TRACKING_INPUT_ENABLED=true

# 是否启用按钮监控（可选，默认 true）
VITE_TRACKING_BUTTON_ENABLED=true
```

### 2. 在 HTML 中使用

#### 输入框监控

输入框需要被带有 `data-zybd` 属性且包含 `aci` 的元素包裹：

```tsx
// 方式1：直接在输入框的父元素上添加 data-zybd
<div data-zybd="aci_username">
  <input type="text" placeholder="用户名" />
</div>

// 方式2：在输入框元素本身添加 data-zybd（如果父元素就是上报节点）
<input type="text" data-zybd="aci_username" placeholder="用户名" />
```

#### 按钮监控

按钮需要带有 `data-zybd` 属性且包含 `acb`：

```tsx
// 方式1：直接在按钮上添加 data-zybd
<button data-zybd="acb_submit">提交</button>

// 方式2：在按钮的父元素上添加 data-zybd
<div data-zybd="acb_cancel">
  <button>取消</button>
</div>
```

### 3. 在组件中使用（可选）

如果需要动态配置或手动控制：

```tsx
import { useTracking } from '@/components/hooks/useTracking';
import type { TrackingConfig } from '@/lib/tracking';

function MyComponent() {
  const postConfig: TrackingConfig = {
    appid: 'your-app-id',
    pageId: window.location.pathname,
    path: window.location.pathname,
    zuid: 'user-id-123',
    url: 'https://your-api.com/report',
  };

  useTracking(postConfig, {
    tracking: {
      enabledInput: true,
      enabledButton: true,
    },
  });

  return <div>...</div>;
}
```

## API 文档

### TrackingProvider

在应用根组件中使用，自动初始化埋点监控。

```tsx
<TrackingProvider
  enabled={true}
  appid="your-app-id"
  zuid="user-id"
  reportUrl="https://your-api.com/report"
  moduleConfig={{
    tracking: {
      enabledInput: true,
      enabledButton: true,
    },
  }}
>
  {children}
</TrackingProvider>
```

### useTracking Hook

手动初始化埋点监控。

```tsx
import { useTracking } from '@/components/hooks/useTracking';

useTracking(postConfig, moduleConfig);
```

### trackingModule API

直接使用模块 API：

```tsx
import trackingModule from '@/lib/tracking';

// 初始化
trackingModule.init({
  appid: 'your-app-id',
  pageId: '/page',
  path: '/page',
  zuid: 'user-id',
  url: 'https://your-api.com/report',
});

// 手动触发上报
trackingModule.flush();

// 设置配置
trackingModule.setConfig({
  reportUrl: 'https://new-api.com/report',
});

// 销毁模块
trackingModule.destroy();
```

## 数据格式

### 输入框上报数据

```json
{
  "mid": "ACQ02",
  "eleId": "aci_username",
  "startTime": 1234567890,
  "endTime": 1234567990,
  "stayTime": 100,
  "val": ":初始值:1,10:输入值1:0,20:输入值2:0,100:最终值:2",
  "appid": "your-app-id",
  "pageId": "/page",
  "path": "/page",
  "event": "input_status",
  "ctime": 1234567890,
  "zuid": "user-id-123",
  "ua": "user-agent",
  "version": "1.0.0",
  "sessionId": "session-id",
  "platform": "PC"
}
```

### 按钮点击上报数据

```json
{
  "mid": "ACQ03",
  "eleId": "acb_submit",
  "clickTime": "2024-01-01 12:00:00",
  "appid": "your-app-id",
  "pageId": "/page",
  "path": "/page",
  "event": "icon_click",
  "ctime": 1234567890,
  "zuid": "user-id-123",
  "ua": "user-agent",
  "version": "1.0.0",
  "sessionId": "session-id",
  "platform": "PC"
}
```

## 配置说明

### 模块配置 (ModuleConfig)

```typescript
{
  storePrefix?: string;           // 存储前缀，默认 'tp_tracking_'
  inputStoreKey?: string;         // 输入框数据存储key，默认 'acquisitionData'
  buttonStoreKey?: string;        // 按钮数据存储key，默认 'acquisitionClick'
  reportUrl?: string;             // 上报URL
  enabled?: boolean;              // 是否开启上报，默认 true
  tracking?: {
    enabledInput?: boolean;        // 是否开启输入框监听，默认 true
    enabledButton?: boolean;       // 是否开启按钮监听，默认 true
    maxParentLevel?: number;       // 最大向上查找层级，默认 8
    inputTypes?: string[];         // 支持的输入框类型
    inputIdType?: string;          // 输入框标识类型，默认 'aci'
    buttonIdType?: string;         // 按钮标识类型，默认 'acb'
  };
}
```

### 上报配置 (TrackingConfig)

```typescript
{
  appid: string;                   // 应用ID（必需）
  pageId: string;                 // 页面ID（必需）
  path: string;                   // 页面路径（必需）
  zuid?: string;                  // 用户ID
  userGid?: string;               // 用户组ID
  district?: string;              // 区域代码
  appver?: string;                // 应用版本
  ch?: string;                    // 渠道
  url?: string;                   // 上报URL（可选，会覆盖全局配置）
  reportFunction?: Function;      // 自定义上报方法
  success?: Function;             // 成功回调
  error?: Function;               // 失败回调
  otherUpload?: Function;         // 其他上报回调
}
```

## 工作原理

1. **事件委托**：在 `document.body` 上统一监听 `click` 事件
2. **元素识别**：通过 `data-zybd` 属性向上查找需要追踪的元素
3. **事件绑定**：识别到输入框后，动态绑定 `input`、`focus`、`blur` 事件
4. **数据存储**：将用户行为数据存储在 Cookie 中
5. **自动上报**：输入框在 `blur` 时上报，按钮点击立即上报
6. **页面卸载保护**：使用 `sendBeacon` 确保页面卸载时数据不丢失

## 注意事项

1. **元素标识**：
   - 输入框的父元素需要有 `data-zybd` 属性且包含 `aci`
   - 按钮需要有 `data-zybd` 属性且包含 `acb`

2. **Cookie 限制**：注意浏览器 Cookie 大小限制（通常 4KB）

3. **跨域问题**：确保上报接口支持 CORS

4. **性能优化**：
   - 使用事件委托，性能优异
   - 防抖保存，避免频繁写入 Cookie
   - 页面卸载时使用 `sendBeacon`，不阻塞页面卸载

## 示例

### 登录表单示例

```tsx
<form>
  <div data-zybd="aci_username">
    <label>用户名</label>
    <input type="text" name="username" />
  </div>

  <div data-zybd="aci_password">
    <label>密码</label>
    <input type="password" name="password" />
  </div>

  <button data-zybd="acb_login" type="submit">
    登录
  </button>
</form>
```

### 自定义上报方法示例

```tsx
trackingModule.init({
  appid: 'your-app-id',
  pageId: '/page',
  path: '/page',
  reportFunction: async (url, data, config) => {
    // 使用 fetch 或其他方式上报
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    return response.json();
  },
});
```

## 目录结构

```
src/lib/tracking/
├── index.ts          # 主入口文件
├── config.ts         # 配置管理
├── types.ts          # 类型定义
├── utils.ts          # 工具函数
├── storage.ts         # 数据存储
├── tracker.ts         # 追踪模块（事件绑定）
├── upload.ts          # 上报模块
└── README.md          # 文档
```

