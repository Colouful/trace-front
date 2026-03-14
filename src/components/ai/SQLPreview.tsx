/**
 * SQL预览组件
 * 使用highlight.js进行语法高亮
 */

import { useEffect, useRef } from 'react';
import hljs from 'highlight.js/lib/core';
import sql from 'highlight.js/lib/languages/sql';
import 'highlight.js/styles/github-dark.css';
import { Button } from 'antd';
import { EditOutlined, CopyOutlined } from '@ant-design/icons';

// 注册SQL语言
hljs.registerLanguage('sql', sql);

interface SQLPreviewProps {
  sql: string;
  explanation?: string;
  onEdit?: (sql: string) => void;
  className?: string;
}

const HIGHLIGHT_DEBOUNCE_MS = 150;

export function SQLPreview({ sql, explanation, onEdit, className }: SQLPreviewProps) {
  const codeRef = useRef<HTMLElement>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      highlightTimerRef.current = null;
      if (codeRef.current) {
        hljs.highlightElement(codeRef.current);
      }
    }, HIGHLIGHT_DEBOUNCE_MS);
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, [sql]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      // TODO: 添加成功提示
    } catch (error) {
      console.error('复制失败:', error);
    }
  };

  return (
    <div className={className}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontWeight: 600 }}>SQL语句</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            size="small"
            icon={<CopyOutlined />}
            onClick={handleCopy}
          >
            复制
          </Button>
          {onEdit && (
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEdit(sql)}
            >
              编辑
            </Button>
          )}
        </div>
      </div>

      <pre style={{
        background: '#0d1117',
        padding: 16,
        borderRadius: 6,
        overflow: 'auto',
        margin: 0,
      }}>
        <code
          ref={codeRef}
          className="language-sql"
          style={{ fontSize: 13, lineHeight: 1.6 }}
        >
          {sql}
        </code>
      </pre>

      {explanation && (
        <div style={{
          marginTop: 12,
          padding: 12,
          background: '#f5f5f5',
          borderRadius: 6,
          fontSize: 13,
          color: '#666',
        }}>
          <strong>说明：</strong> {explanation}
        </div>
      )}
    </div>
  );
}
