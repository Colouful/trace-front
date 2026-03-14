/**
 * 聊天消息项组件
 * 展示单条消息（用户问题或AI回复）
 */

import { Card, Spin, Alert, Button, message } from "antd";
import { UserOutlined, CopyOutlined } from "@ant-design/icons";
import ReactMarkdown from "react-markdown";
import brAiPng from "@/assets/login/br-ai.png";
import remarkGfm from "remark-gfm";
import { SQLPreview } from "./SQLPreview";
import { DataTable } from "./DataTable";
import type { ChatMessage } from "@/types/ai";

interface ChatMessageItemProps {
  message: ChatMessage;
  onEditSQL?: (sql: string) => void;
  className?: string;
}

function buildCopyText(message: ChatMessage): string {
  const parts: string[] = [];
  if (message.metadata?.sql) {
    parts.push("SQL语句\n" + message.metadata.sql);
    if (message.metadata.sqlExplanation) {
      parts.push("\n说明\n" + message.metadata.sqlExplanation);
    }
  }
  if (message.metadata?.queryResult) {
    const data = Array.isArray(message.metadata.queryResult.data)
      ? message.metadata.queryResult.data
      : [];
    const total = message.metadata.queryResult.total ?? data.length;
    parts.push(`\n共 ${total} 条记录`);
  }
  if (message.content?.trim()) {
    parts.push("\nAI洞察\n" + message.content.trim());
  }
  return parts.join("\n") || "";
}

export function ChatMessageItem({
  message,
  onEditSQL,
  className,
}: ChatMessageItemProps) {
  const isUser = message.role === "user";
  const isLoading =
    message.type === "query" &&
    !message.metadata?.queryResult &&
    !message.metadata?.error;

  const handleCopy = async () => {
    const text = buildCopyText(message);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      message.success("已复制");
    } catch {
      message.error("复制失败");
    }
  };

  return (
    <div
      className={className}
      style={{
        display: "flex",
        gap: 12,
        marginBottom: 24,
      }}
    >
      {/* 头像 */}
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: isUser ? "50%" : undefined,
          background: isUser ? "#1890ff" : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          flexShrink: 0,
          overflow: "hidden",
        }}
      >
        {isUser ? (
          <UserOutlined />
        ) : (
          <img
            src={brAiPng}
            alt="AI"
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        )}
      </div>

      {/* 消息内容 */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ marginBottom: 4, fontSize: 13, color: "#999" }}>
          {isUser ? "您" : "百观埋点助手"}
          <span style={{ marginLeft: 8 }}>
            {(() => {
              const ts = Number(message.timestamp);
              const date = Number.isFinite(ts) ? new Date(ts) : new Date();
              return date.toLocaleTimeString("zh-CN", {
                hour: "2-digit",
                minute: "2-digit",
              });
            })()}
          </span>
        </div>

        <Card size="small" style={{ background: isUser ? "#f5f5f5" : "#fff" }}>
          {/* 用户消息 */}
          {isUser && (
            <div style={{ whiteSpace: "pre-wrap" }}>{message.content}</div>
          )}

          {/* AI消息 - 加载中（tip 需在 nest 模式下生效） */}
          {!isUser && isLoading && (
            <div style={{ textAlign: "center", padding: 20 }}>
              <Spin tip="AI正在思考...">
                <div style={{ minHeight: 44 }} />
              </Spin>
            </div>
          )}

          {/* AI消息 - 错误 */}
          {!isUser && message.metadata?.error && (
            <Alert
              type="error"
              message="查询失败"
              description={message.metadata.error}
              showIcon
            />
          )}

          {/* AI消息 - SQL预览 */}
          {!isUser && message.metadata?.sql && (
            <SQLPreview
              sql={message.metadata.sql}
              explanation={message.metadata.sqlExplanation}
              onEdit={onEditSQL}
              style={{ marginBottom: 16 }}
            />
          )}

          {/* AI消息 - 查询结果 */}
          {!isUser && message.metadata?.queryResult && (
            <DataTable
              data={
                Array.isArray(message.metadata.queryResult.data)
                  ? message.metadata.queryResult.data
                  : []
              }
              style={{ marginBottom: 16 }}
            />
          )}

          {/* AI消息 - 洞察分析 */}
          {!isUser && message.content && (
            <div
              style={{
                padding: 12,
                background: "#f9f9f9",
                borderRadius: 6,
                borderLeft: "3px solid #52c41a",
              }}
            >
              <div
                style={{ fontWeight: 600, marginBottom: 8, color: "#52c41a" }}
              >
                💡 AI洞察
              </div>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </Card>
        {/* AI 回复下方复制按钮 */}
        {!isUser && buildCopyText(message) && (
          <div style={{ marginTop: 8 }}>
            <Button
              type="text"
              size="small"
              icon={<CopyOutlined />}
              onClick={handleCopy}
            >
              复制
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
