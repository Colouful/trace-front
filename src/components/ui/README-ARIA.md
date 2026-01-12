# React Aria Components 使用指南

本项目优先使用 [React Aria Components](https://react-aria.adobe.com/getting-started) 作为组件库。

## 已实现的组件

### Tooltip

基于 [React Aria Tooltip](https://react-aria.adobe.com/Tooltip) 实现，支持主题切换。

#### 基本用法

```tsx
import { AriaTooltip, AriaTooltipTrigger } from '@/components/ui/aria-tooltip';

function Example() {
  return (
    <AriaTooltipTrigger>
      <Button>Hover me</Button>
      <AriaTooltip>This is a tooltip</AriaTooltip>
    </AriaTooltipTrigger>
  );
}
```

#### 带自定义触发元素

```tsx
import { Focusable } from 'react-aria-components';
import { AriaTooltip, AriaTooltipTrigger } from '@/components/ui/aria-tooltip';

function Example() {
  return (
    <AriaTooltipTrigger>
      <Focusable>
        <span role="button">Custom trigger</span>
      </Focusable>
      <AriaTooltip>Tooltip content</AriaTooltip>
    </AriaTooltipTrigger>
  );
}
```

#### 配置选项

`AriaTooltipTrigger` 支持以下常用属性：

- `delay`: 延迟显示时间（毫秒），默认有 warmup 延迟
- `isDisabled`: 禁用 tooltip
- `closeDelay`: 关闭延迟时间

`AriaTooltip` 支持以下属性：

- `placement`: 位置（'top' | 'bottom' | 'left' | 'right'）
- `offset`: 偏移量
- `className`: 自定义样式类

#### 主题支持

Tooltip 自动支持主题切换，使用以下 CSS 变量：

- `--tooltip-bg`: 背景色（light: #ffffff, dark: rgba(0, 0, 0, 0.9)）
- `--tooltip-text`: 文字颜色（light: #000000, dark: #00d8ff）
- `--tooltip-border`: 边框颜色
- `--tooltip-shadow`: 阴影效果

这些变量在 `src/styles/variables.css` 中定义，会根据 `data-theme` 属性自动切换。

## 更多组件

参考 [React Aria Components 文档](https://react-aria.adobe.com/getting-started) 了解更多可用组件：

- Button
- Dialog
- Popover
- Menu
- Select
- 等等...

## 迁移指南

从其他组件库迁移到 React Aria Components：

1. **从 @umami/react-zen Tooltip 迁移**：
   ```tsx
   // 旧代码
   import { Tooltip, TooltipTrigger } from '@umami/react-zen';
   
   // 新代码
   import { AriaTooltip, AriaTooltipTrigger } from '@/components/ui/aria-tooltip';
   ```

2. **从 Radix UI Tooltip 迁移**：
   ```tsx
   // 旧代码
   import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
   
   // 新代码
   import { AriaTooltip, AriaTooltipTrigger } from '@/components/ui/aria-tooltip';
   ```

## 优势

- ✅ 完全无障碍（ARIA）支持
- ✅ 键盘导航支持
- ✅ 主题自动切换
- ✅ 轻量级，无运行时样式生成
- ✅ 与 React 19 完全兼容
- ✅ 类型安全（TypeScript）

