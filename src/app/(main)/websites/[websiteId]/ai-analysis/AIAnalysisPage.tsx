/**
 * AI数据分析主页面
 * 提供对话式数据查询功能
 */

import { useState } from "react";
import { useParams } from "react-router-dom";
import { Layout, Button, message } from "antd";
import { ClearOutlined } from "@ant-design/icons";
import sqPng from "@/assets/login/sq.png";
import zkPng from "@/assets/login/zk.png";
import { PageBody } from "@/components/common/PageBody";
import { ChatMessageList } from "@/components/ai/ChatMessageList";
import { ChatInput } from "@/components/ai/ChatInput";
import { HistorySidebar } from "@/components/ai/HistorySidebar";
import { useAIQuery } from "@/components/hooks/queries/useAIQuery";
import { useAIAnalysisStore } from "@/store/ai-analysis";
import { getQueryHistoryDetail, getQueryHistoryBySession } from "@/lib/query-history";
import { useLoginQuery } from "@/components/hooks";
import type { ChatMessage, QueryHistory } from "@/types/ai";

const { Sider, Content } = Layout;

export function AIAnalysisPage() {
  const { websiteId } = useParams<{ websiteId: string }>();
  const { user } = useLoginQuery();
  const userId = user?.id || "";
  const [siderCollapsed, setSiderCollapsed] = useState(false);

  const {
    messages,
    addMessage,
    updateMessage,
    clearMessages,
    currentSessionId,
    setCurrentSessionId,
    selectedHistoryId,
    setSelectedHistoryId,
    isLoading,
    setLoading,
    setError,
  } = useAIAnalysisStore();

  const { executeAIQuery, isGeneratingSQL, isGeneratingInsights } = useAIQuery({
    websiteId: websiteId!,
    userId,
    onSuccess: () => {},
    onError: () => {},
  });

  const handleSubmit = async (question: string) => {
    // 添加用户消息
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
      timestamp: Date.now(),
      type: "text",
    };
    addMessage(userMessage);

    // 添加AI回复占位消息（用本地 id，避免 onSuccess 闭包拿到旧 id 导致不回显）
    const assistantMessageId = `assistant-${Date.now()}`;
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
      type: "query",
    };
    addMessage(assistantMessage);

    setLoading(true);
    try {
      let sessionId = currentSessionId;
      if (!sessionId) {
        const newId = crypto.randomUUID();
        setCurrentSessionId(newId);
        sessionId = newId;
      }
      const result = await executeAIQuery(
        question,
        messages,
        assistantMessageId,
        sessionId
      );
      updateMessage(assistantMessageId, {
        content: result.insights,
        type: "result",
        metadata: {
          sql: result.aiResponse.sql,
          sqlExplanation: result.aiResponse.explanation,
          queryResult: {
            data: result.queryResult.data,
            total: result.queryResult.total,
            pageNum: result.queryResult.pageNum,
            pageSize: result.queryResult.pageSize,
          },
        },
      });
    } catch (error) {
      const err = error instanceof Error ? error : new Error("未知错误");
      message.error(err.message);
      updateMessage(assistantMessageId, {
        metadata: { error: err.message },
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClearMessages = () => {
    clearMessages();
    setSelectedHistoryId(null);
    setCurrentSessionId(crypto.randomUUID());
  };

  const handleSelectHistory = async (history: QueryHistory) => {
    try {
      setLoading(true);
      clearMessages();

      if (history.sessionId) {
        setCurrentSessionId(history.sessionId);
        const items = await getQueryHistoryBySession(history.sessionId);
        for (const { history: h, detail } of items) {
          addMessage({
            id: `user-${h.historyId}`,
            role: "user",
            content: h.question,
            timestamp: new Date(h.createdAt).getTime(),
            type: "text",
          });
          addMessage({
            id: `assistant-${h.historyId}`,
            role: "assistant",
            content: detail.aiInsights || "",
            timestamp: new Date(detail.createdAt).getTime(),
            type: "result",
            metadata: {
              sql: detail.sqlStatement,
              sqlExplanation: detail.sqlExplanation,
              queryResult: detail.resultSummary as any,
            },
          });
        }
        setSelectedHistoryId(items.length > 0 ? items[0].history.historyId : null);
      } else {
        setCurrentSessionId(null);
        const detail = await getQueryHistoryDetail(history.historyId);
        addMessage({
          id: `user-${Date.now()}`,
          role: "user",
          content: history.question,
          timestamp: new Date(history.createdAt).getTime(),
          type: "text",
        });
        addMessage({
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: detail.aiInsights || "",
          timestamp: new Date(detail.createdAt).getTime(),
          type: "result",
          metadata: {
            sql: detail.sqlStatement,
            sqlExplanation: detail.sqlExplanation,
            queryResult: detail.resultSummary as any,
          },
        });
        setSelectedHistoryId(history.historyId);
      }
    } catch (error) {
      message.error("加载历史记录失败");
    } finally {
      setLoading(false);
    }
  };

  if (!websiteId) {
    return <PageBody error={{ message: "缺少网站ID" }} />;
  }

  return (
    <Layout style={{ height: "80vh", maxHeight: "100%" }}>
      {/* 左侧历史记录 */}
      <Sider
        collapsed={siderCollapsed}
        collapsedWidth={48}
        width={300}
        trigger={null}
        style={{
          background: "#fff",
          borderRight: "1px solid #f0f0f0",
          height: "100%",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            padding: "16px",
            borderBottom: "1px solid #f0f0f0",
            display: "flex",
            alignItems: "center",
            justifyContent: siderCollapsed ? "center" : "space-between",
            gap: 8,
          }}
        >
          {!siderCollapsed && (
            <h3 style={{ margin: 0, fontSize: 16, color: "#000", flex: 1 }}>查询历史</h3>
          )}
          <Button
            type="text"
            size="small"
            style={{
              padding: 4,
              minWidth: 24,
              minHeight: 24,
              background: "#595959",
              borderRadius: 4,
            }}
            onClick={() => setSiderCollapsed((c) => !c)}
          >
            <img
              src={siderCollapsed ? zkPng : sqPng}
              alt={siderCollapsed ? "展开" : "收起"}
              style={{ width: 20, height: 20, display: "block" }}
            />
          </Button>
        </div>
        {!siderCollapsed && (
          <HistorySidebar
            websiteId={websiteId}
            userId={userId}
            selectedHistoryId={selectedHistoryId}
            onSelectHistory={handleSelectHistory}
          />
        )}
      </Sider>

      {/* 主内容区 */}
      <Content
        style={{
          display: "flex",
          flexDirection: "column",
          background: "#fff",
          height: "100%",
        }}
      >
        {/* 顶部工具栏 */}
        <div
          style={{
            padding: "12px 24px",
            borderBottom: "1px solid #f0f0f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 18 }}>AI数据分析</h2>
          <Button
            icon={<ClearOutlined />}
            onClick={handleClearMessages}
            disabled={messages.length === 0}
          >
            清空对话
          </Button>
        </div>

        {/* 消息列表 */}
        <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
          <ChatMessageList messages={messages} />
        </div>

        {/* 底部输入框 */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #f0f0f0",
            background: "#fafafa",
            flexShrink: 0,
          }}
        >
          <ChatInput
            onSubmit={handleSubmit}
            disabled={isLoading || isGeneratingSQL || isGeneratingInsights}
          />
          {(isGeneratingSQL || isGeneratingInsights) && (
            <div style={{ marginTop: 8, fontSize: 12, color: "#999" }}>
              {isGeneratingSQL && "正在生成SQL..."}
              {isGeneratingInsights && "正在生成数据洞察..."}
            </div>
          )}
        </div>
      </Content>
    </Layout>
  );
}
