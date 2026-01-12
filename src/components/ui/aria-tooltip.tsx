/**
 * React Aria Components Tooltip
 * 基于 https://react-aria.adobe.com/Tooltip 实现
 * 支持主题切换（light/dark）
 *
 * 使用方式：
 * ```tsx
 * import { AriaTooltip, AriaTooltipTrigger } from '@/components/ui/aria-tooltip';
 *
 * <AriaTooltipTrigger>
 *   <Button>Hover me</Button>
 *   <AriaTooltip>Tooltip content</AriaTooltip>
 * </AriaTooltipTrigger>
 * ```
 */

import * as React from "react";
import {
  OverlayArrow,
  Tooltip as AriaTooltipBase,
  TooltipProps as AriaTooltipPropsBase,
  TooltipTrigger as AriaTooltipTriggerBase,
  TooltipTriggerComponentProps,
} from "react-aria-components";
import { cn } from "@/lib/utils";

export interface AriaTooltipProps
  extends Omit<AriaTooltipPropsBase, "children"> {
  children: React.ReactNode;
}

/**
 * Tooltip 组件 - 基于 React Aria Components
 * 自动支持主题切换，使用 CSS 变量：
 * - --tooltip-bg: 背景色
 * - --tooltip-text: 文字颜色
 * - --tooltip-border: 边框颜色
 * - --tooltip-shadow: 阴影效果
 */
export function AriaTooltip({
  children,
  className,
  ...props
}: AriaTooltipProps) {
  return (
    <AriaTooltipBase
      {...props}
      className={cn(
        "z-50 overflow-hidden rounded-md border px-3 py-1.5 text-sm shadow-md",
        "bg-[var(--tooltip-bg)] text-[var(--tooltip-text)] border-[var(--tooltip-border)]",
        "[box-shadow:var(--tooltip-shadow)]",
        "animate-in fade-in-0 zoom-in-95",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        "data-[side=bottom]:slide-in-from-top-2",
        "data-[side=left]:slide-in-from-right-2",
        "data-[side=right]:slide-in-from-left-2",
        "data-[side=top]:slide-in-from-bottom-2",
        className
      )}
    >
      <OverlayArrow>
        <svg
          width={8}
          height={8}
          viewBox="0 0 8 8"
          className="block fill-[var(--tooltip-bg)]"
        >
          <path d="M0 0 L4 4 L8 0" />
        </svg>
      </OverlayArrow>
      {children}
    </AriaTooltipBase>
  );
}

/**
 * TooltipTrigger 组件 - 基于 React Aria Components
 * 包装触发元素和 Tooltip 内容
 */
export function AriaTooltipTrigger(props: TooltipTriggerComponentProps) {
  return <AriaTooltipTriggerBase {...props} />;
}
