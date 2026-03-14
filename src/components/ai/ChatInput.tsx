/**
 * 聊天输入组件
 * 支持多行输入和快捷键提交
 */

import { useState, useRef, KeyboardEvent } from 'react';
import { Input, Button } from 'antd';
import { SendOutlined } from '@ant-design/icons';

const { TextArea } = Input;

interface ChatInputProps {
  onSubmit: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export function ChatInput({
  onSubmit,
  disabled,
  placeholder = '输入您的问题，例如：最近7天的PV趋势是什么？',
  className,
}: ChatInputProps) {
  const [value, setValue] = useState('');
  const textAreaRef = useRef<any>(null);

  const handleSubmit = () => {
    const trimmedValue = value.trim();
    if (!trimmedValue || disabled) return;

    onSubmit(trimmedValue);
    setValue('');

    // 重置焦点
    setTimeout(() => {
      textAreaRef.current?.focus();
    }, 0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter') return;
    // Option+Enter (Mac) / Alt+Enter (Windows): 换行，不阻止默认
    if (e.altKey) return;
    // 单独 Enter 或 Cmd/Ctrl+Enter: 提交
    e.preventDefault();
    handleSubmit();
  };

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        gap: 8,
        alignItems: 'flex-end',
        position: 'relative',
        zIndex: 200,
      }}
    >
      <TextArea
        ref={textAreaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoSize={{ minRows: 2, maxRows: 6 }}
        style={{ flex: 1, minHeight: 64 }}
      />
      <Button
        type="primary"
        htmlType="button"
        icon={<SendOutlined />}
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        style={{ height: 32, zIndex: 200 }}
      >
        发送
      </Button>
    </div>
  );
}
