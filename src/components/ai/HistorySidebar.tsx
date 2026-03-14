/**
 * 历史记录侧边栏组件
 * 展示查询历史列表，按 sessionId 分组展示多轮会话
 */

import { useMemo } from 'react';
import { Button, Empty, Spin, Popconfirm } from 'antd';
import { DeleteOutlined, HistoryOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getQueryHistory, deleteQueryHistory } from '@/lib/query-history';
import type { QueryHistory } from '@/types/ai';

interface HistorySidebarProps {
  websiteId: string;
  userId: string;
  selectedHistoryId: string | null;
  onSelectHistory: (history: QueryHistory) => void;
  className?: string;
}

type SidebarRow =
  | { type: 'session'; sessionId: string; items: QueryHistory[]; first: QueryHistory }
  | { type: 'single'; item: QueryHistory };

function buildSidebarRows(historyList: QueryHistory[]): SidebarRow[] {
  const bySession = new Map<string, QueryHistory[]>();
  const noSession: QueryHistory[] = [];
  for (const h of historyList) {
    const sid = h.sessionId ?? '';
    if (sid) {
      if (!bySession.has(sid)) bySession.set(sid, []);
      bySession.get(sid)!.push(h);
    } else {
      noSession.push(h);
    }
  }
  const rows: SidebarRow[] = [];
  for (const [, items] of bySession.entries()) {
    const sorted = [...items].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    rows.push({ type: 'session', sessionId: sorted[0].sessionId!, items: sorted, first: sorted[0] });
  }
  for (const item of noSession) {
    rows.push({ type: 'single', item });
  }
  rows.sort((a, b) => {
    const timeA = a.type === 'session' ? Math.max(...a.items.map((i) => new Date(i.createdAt).getTime())) : new Date(a.item.createdAt).getTime();
    const timeB = b.type === 'session' ? Math.max(...b.items.map((i) => new Date(i.createdAt).getTime())) : new Date(b.item.createdAt).getTime();
    return timeB - timeA;
  });
  return rows;
}

export function HistorySidebar({
  websiteId,
  userId,
  selectedHistoryId,
  onSelectHistory,
  className,
}: HistorySidebarProps) {
  const queryClient = useQueryClient();

  const { data: historyList = [], isLoading } = useQuery({
    queryKey: ['queryHistory', websiteId, userId],
    queryFn: () => getQueryHistory(websiteId, userId),
    enabled: !!websiteId && !!userId,
  });

  const rows = useMemo(() => buildSidebarRows(historyList), [historyList]);

  const deleteMutation = useMutation({
    mutationFn: deleteQueryHistory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queryHistory', websiteId, userId] });
    },
  });

  const handleDelete = (historyId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteMutation.mutate(historyId);
  };

  const handleDeleteSession = (items: QueryHistory[], e: React.MouseEvent) => {
    e.stopPropagation();
    for (const item of items) {
      deleteMutation.mutate(item.historyId);
    }
  };

  if (isLoading) {
    return (
      <div className={className} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, padding: 24 }}>
        <Spin />
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className={className} style={{ padding: 24 }}>
        <Empty
          image={<HistoryOutlined style={{ fontSize: 48, color: '#ccc' }} />}
          description="暂无历史记录"
          imageStyle={{ height: 60 }}
        />
      </div>
    );
  }

  return (
    <div className={className}>
      {rows.map((row) => {
        if (row.type === 'session') {
          const selected = row.items.some((i) => i.historyId === selectedHistoryId);
          const title = row.first.title || row.first.question;
          const preview = title.length > 50 ? `${title.substring(0, 50)}...` : title;
          return (
            <div
              key={row.sessionId}
              onClick={() => onSelectHistory(row.first)}
              style={{
                cursor: 'pointer',
                background: selected ? '#e6f7ff' : 'transparent',
                padding: '12px 16px',
                borderBottom: '1px solid #f0f0f0',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, color: '#000' }}>
                  {preview}
                </div>
                <div style={{ fontSize: 12, color: '#666' }}>
                  共 {row.items.length} 轮 · {new Date(row.first.createdAt).toLocaleString('zh-CN')}
                </div>
              </div>
              <Popconfirm
                title="确认删除此会话全部记录？"
                onConfirm={(e) => handleDeleteSession(row.items, e as React.MouseEvent)}
                okText="删除"
                cancelText="取消"
              >
                <Button
                  type="text"
                  size="small"
                  icon={<DeleteOutlined />}
                  danger
                  onClick={(e) => e.stopPropagation()}
                />
              </Popconfirm>
            </div>
          );
        }
        const item = row.item;
        const selected = selectedHistoryId === item.historyId;
        return (
          <div
            key={item.historyId}
            onClick={() => onSelectHistory(item)}
            style={{
              cursor: 'pointer',
              background: selected ? '#e6f7ff' : 'transparent',
              padding: '12px 16px',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, color: '#000' }}>
                {item.title || item.question}
              </div>
              <div style={{ fontSize: 12, color: '#666' }}>
                <div style={{ marginBottom: 2 }}>
                  {item.sqlPreview && item.sqlPreview.length > 50
                    ? `${item.sqlPreview.substring(0, 50)}...`
                    : item.sqlPreview}
                </div>
                <div>
                  {new Date(item.createdAt).toLocaleString('zh-CN')} · {item.resultCount} 条结果
                </div>
              </div>
            </div>
            <Popconfirm
              title="确认删除此记录？"
              onConfirm={(e) => handleDelete(item.historyId, e as React.MouseEvent)}
              okText="删除"
              cancelText="取消"
            >
              <Button
                type="text"
                size="small"
                icon={<DeleteOutlined />}
                danger
                onClick={(e) => e.stopPropagation()}
              />
            </Popconfirm>
          </div>
        );
      })}
    </div>
  );
}
