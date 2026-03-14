/**
 * 聊天消息列表组件
 * 展示所有聊天消息
 */

import { useEffect, useRef } from 'react';
import { Empty } from 'antd';
import { ChatMessageItem } from './ChatMessageItem';
import type { ChatMessage } from '@/types/ai';

interface ChatMessageListProps {
  messages: ChatMessage[];
  onEditSQL?: (sql: string) => void;
  className?: string;
}

export function ChatMessageList({ messages, onEditSQL, className }: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className={className} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <Empty
          description="开始您的第一个查询"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    );
  }

  return (
    <div className={className} style={{ padding: '16px 24px', height: '100%' }}>
      {messages.map((message) => (
        <ChatMessageItem
          key={message.id}
          message={message}
          onEditSQL={onEditSQL}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
