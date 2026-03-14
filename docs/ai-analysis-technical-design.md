# AI数据分析功能 - 技术设计方案 V1

## 1. 功能概述

为百观埋点系统添加AI驱动的对话式数据查询功能，用户通过自然语言提问，AI自动生成SQL并调用后端API执行查询，以表格和洞察分析的形式展示结果。

---

## 2. 技术架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        前端 (React)                          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  AI分析页面 (AIAnalysisPage)                          │  │
│  │  ├─ 聊天消息列表 (ChatMessageList)                    │  │
│  │  ├─ 消息输入框 (ChatInput)                            │  │
│  │  ├─ SQL预览组件 (SQLPreview)                          │  │
│  │  ├─ 数据表格展示 (DataTable)                          │  │
│  │  └─ 历史记录侧边栏 (HistorySidebar)                   │  │
│  └───────────────────────────────────────────────────────┘  │
│                            ↓                                 │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  API层 (useAIQuery)                                   │  │
│  │  ├─ 调用AI服务生成SQL                                 │  │
│  │  ├─ 调用即席查询API执行SQL                            │  │
│  │  └─ 处理响应和错误                                    │  │
│  └───────────────────────────────────────────────────────┘  │
│                            ↓                                 │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  状态管理                                              │  │
│  │  ├─ 对话历史 (Zustand)                                │  │
│  │  ├─ 查询历史 (数据库持久化)                           │  │
│  │  └─ 当前会话状态 (React State)                        │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    后端服务 (NestJS)                         │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  即席查询API                                           │  │
│  │  POST /api/admin/query                                │  │
│  │  ├─ 鉴权：X-Adhoc-Query-Key                           │  │
│  │  ├─ SQL安全校验（只读）                               │  │
│  │  ├─ 执行MySQL查询                                     │  │
│  │  └─ 返回结果（最多5000行）                            │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 技术栈选型

| 类别 | 技术选型 | 版本 | 说明 |
|------|---------|------|------|
| **AI服务** | 阿里千问 DashScope API | HTTP API | Qwen3.5-Plus模型，原生fetch调用 |
| **SQL高亮** | highlight.js | ^11.11.1 | 已在项目中，成熟稳定 |
| **Markdown渲染** | react-markdown | ^9.0.0 | 渲染AI生成的分析文本 |
| **表格组件** | Ant Design Table | ^6.1.4 | 已在项目中，功能完善 |
| **状态管理** | Zustand | ^5.0.9 | 已在项目中，轻量高效 |
| **HTTP客户端** | useApi hook + fetch | - | 项目现有，统一鉴权 |
| **数据持久化** | MySQL数据库 | 5.7+ | 查询历史双表存储 |

**AI服务配置**：
- API端点：`https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation`
- 模型名称：`qwen-plus`（Qwen3.5-Plus）
- API密钥：存储在环境变量 `VITE_DASHSCOPE_API_KEY`
- 调用方式：HTTP直接调用（DashScope无官方Node.js SDK）

---

## 3. 核心功能设计

### 3.1 对话流程

```
用户输入问题
    ↓
前端调用AI服务（Claude API）
    ├─ 提供问题
    ├─ 提供数据库schema上下文
    └─ 提供历史对话上下文
    ↓
AI返回结构化响应
    ├─ SQL语句
    ├─ SQL说明
    └─ 预期结果描述
    ↓
前端展示SQL预览（可编辑）
    ↓
用户确认执行
    ↓
调用即席查询API
    ├─ 请求头：X-Adhoc-Query-Key
    ├─ Body：{ query: "SELECT ...", pageNum: 1, pageSize: 100 }
    └─ 环境：当前域名+80端口
    ↓
后端返回查询结果
    ↓
前端展示结果
    ├─ Markdown表格
    ├─ 原始数据（可折叠）
    └─ AI生成的数据洞察
    ↓
保存到历史记录
```

### 3.2 数据模型

#### 3.2.1 消息类型定义

```typescript
// src/types/ai.ts

export interface ChatMessage {
  id: string;                    // 消息唯一ID
  role: 'user' | 'assistant';    // 角色
  content: string;               // 消息内容
  timestamp: number;             // 时间戳
  type: 'text' | 'query' | 'result'; // 消息类型
  metadata?: {
    sql?: string;                // SQL语句
    sqlExplanation?: string;     // SQL说明
    queryResult?: QueryResult;   // 查询结果
    error?: string;              // 错误信息
  };
}

export interface QueryResult {
  data: any[];                   // 查询结果数据
  total?: number;                // 总条数（分页时）
  pageNum?: number;              // 当前页码
  pageSize?: number;             // 每页条数
  executionTime?: number;        // 执行时间（ms）
}

export interface QueryHistory {
  historyId: string;             // 历史记录主键（UUID）
  websiteId: string;             // 项目标识
  userId: string;                // 用户标识
  title?: string;                // 查询历史标题
  question: string;              // 用户原始问题
  sqlPreview?: string;           // SQL语句预览（前200字符）
  resultCount: number;           // 查询结果条数
  executionTime: number;         // SQL执行时间（毫秒）
  createdAt: string;             // 创建时间
  updatedAt: string;             // 最近操作时间
}

export interface QueryHistoryDetail {
  detailId: string;              // 详细记录主键（UUID）
  historyId: string;             // 关联主表
  queryType: string;             // 查询类型：ai_sql_query等
  sqlStatement: string;          // 完整SQL语句
  sqlExplanation?: string;       // AI生成的SQL说明
  parameters?: Record<string, any>; // 查询条件参数（JSON）
  resultSummary?: Record<string, any>; // 查询结果快照（JSON）
  aiInsights?: string;           // AI生成的数据洞察
  errorMessage?: string;         // 错误信息
  status: 'success' | 'failed' | 'timeout'; // 执行状态
  executionTime: number;         // SQL执行时间（毫秒）
  createdAt: string;             // 创建时间
}

export interface AIAnalysisSession {
  id: string;                    // 会话ID
  websiteId: string;             // 网站ID
  messages: ChatMessage[];       // 消息列表
  createdAt: number;             // 创建时间
  updatedAt: number;             // 更新时间
}
```

#### 3.2.2 API请求/响应格式

```typescript
// 即席查询API请求
interface AdhocQueryRequest {
  query: string;                 // SQL语句（必填）
  pageNum?: number;              // 页码（可选）
  pageSize?: number;             // 每页条数（可选）
}

// 即席查询API响应（不分页）
interface AdhocQueryResponse {
  data: any[];                   // 查询结果
}

// 即席查询API响应（分页）
interface AdhocQueryPagedResponse {
  data: any[];                   // 当前页数据
  total: number;                 // 总条数
  pageNum: number;               // 当前页码
  pageSize: number;              // 每页条数
}

// AI服务请求
interface AIQueryRequest {
  question: string;              // 用户问题
  websiteId: string;             // 网站ID
  context?: {
    previousMessages?: ChatMessage[]; // 历史消息
    databaseSchema?: string;     // 数据库schema
  };
}

// AI服务响应
interface AIQueryResponse {
  sql: string;                   // 生成的SQL
  explanation: string;           // SQL说明
  insights?: string;             // 数据洞察（可选）
}
```

---

## 4. 关键组件设计

### 4.1 页面组件

#### AIAnalysisPage.tsx
```typescript
// src/app/(main)/websites/[websiteId]/ai-analysis/AIAnalysisPage.tsx

export function AIAnalysisPage({ websiteId }: { websiteId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // 发送消息
  const handleSendMessage = async (question: string) => {
    // 1. 添加用户消息
    // 2. 调用AI生成SQL
    // 3. 展示SQL预览
    // 4. 用户确认后执行查询
    // 5. 展示结果和洞察
    // 6. 保存到历史
  };

  return (
    <Column gap>
      <PageHeader title="AI数据分析" />
      <Row gap>
        <ChatContainer>
          <ChatMessageList messages={messages} />
          <ChatInput onSend={handleSendMessage} disabled={isLoading} />
        </ChatContainer>
        {showHistory && (
          <HistorySidebar
            websiteId={websiteId}
            onSelectHistory={(history) => {/* 重新执行 */}}
          />
        )}
      </Row>
    </Column>
  );
}
```

### 4.2 核心组件

#### ChatMessageList.tsx
```typescript
// src/components/ai/ChatMessageList.tsx

export function ChatMessageList({ messages }: { messages: ChatMessage[] }) {
  return (
    <Column gap="3" padding="4">
      {messages.map(message => (
        <ChatMessageItem key={message.id} message={message} />
      ))}
    </Column>
  );
}
```

#### ChatMessageItem.tsx
```typescript
// src/components/ai/ChatMessageItem.tsx

export function ChatMessageItem({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return <UserMessage content={message.content} />;
  }

  if (message.type === 'query' && message.metadata?.sql) {
    return (
      <AssistantMessage>
        <SQLPreview sql={message.metadata.sql} />
        <Text>{message.metadata.sqlExplanation}</Text>
        <Button onPress={executeQuery}>执行查询</Button>
      </AssistantMessage>
    );
  }

  if (message.type === 'result' && message.metadata?.queryResult) {
    return (
      <AssistantMessage>
        <DataTable data={message.metadata.queryResult.data} />
        <Markdown>{message.content}</Markdown> {/* AI洞察 */}
      </AssistantMessage>
    );
  }

  return <AssistantMessage content={message.content} />;
}
```

#### SQLPreview.tsx
```typescript
// src/components/ai/SQLPreview.tsx
import hljs from 'highlight.js/lib/core';
import sql from 'highlight.js/lib/languages/sql';

hljs.registerLanguage('sql', sql);

export function SQLPreview({
  sql,
  editable = false,
  onEdit
}: {
  sql: string;
  editable?: boolean;
  onEdit?: (newSql: string) => void;
}) {
  const highlightedCode = hljs.highlight(sql, { language: 'sql' }).value;

  return (
    <Panel>
      <Row justifyContent="space-between">
        <Text weight="bold">SQL语句</Text>
        {editable && <Button size="sm" onPress={/* 编辑 */}>编辑</Button>}
      </Row>
      <pre>
        <code
          className="hljs language-sql"
          dangerouslySetInnerHTML={{ __html: highlightedCode }}
        />
      </pre>
    </Panel>
  );
}
```

#### DataTable.tsx
```typescript
// src/components/ai/DataTable.tsx
import { Table } from 'antd';

export function DataTable({ data }: { data: any[] }) {
  if (!data || data.length === 0) {
    return <Text>暂无数据</Text>;
  }

  // 自动生成列配置
  const columns = Object.keys(data[0]).map(key => ({
    title: key,
    dataIndex: key,
    key: key,
  }));

  return (
    <Table
      columns={columns}
      dataSource={data}
      pagination={{ pageSize: 20 }}
      scroll={{ x: 'max-content' }}
    />
  );
}
```

#### HistorySidebar.tsx
```typescript
// src/components/ai/HistorySidebar.tsx

export function HistorySidebar({
  websiteId,
  onSelectHistory
}: {
  websiteId: string;
  onSelectHistory: (history: QueryHistory) => void;
}) {
  const history = useQueryHistory(websiteId);

  return (
    <Panel width="300px">
      <Text weight="bold">查询历史</Text>
      <Column gap="2">
        {history.map(item => (
          <HistoryItem
            key={item.id}
            history={item}
            onClick={() => onSelectHistory(item)}
          />
        ))}
      </Column>
    </Panel>
  );
}
```

---

## 5. API集成设计

### 5.1 即席查询API集成

```typescript
// src/components/hooks/queries/useAdhocQuery.ts

export function useAdhocQuery() {
  const { post } = useApi();

  const executeQuery = async (
    sql: string,
    options?: { pageNum?: number; pageSize?: number }
  ): Promise<QueryResult> => {
    const baseUrl = window.location.origin.replace(/:\d+$/, ':80');
    const adhocKey = import.meta.env.VITE_ADHOC_QUERY_SECRET;

    const response = await fetch(`${baseUrl}/api/admin/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Adhoc-Query-Key': adhocKey,
      },
      body: JSON.stringify({
        query: sql,
        ...options,
      }),
    });

    if (!response.ok) {
      throw new Error('查询失败');
    }

    return response.json();
  };

  return { executeQuery };
}
```

### 5.2 AI服务集成

```typescript
// src/lib/ai-service.ts

const DASHSCOPE_API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation';

export async function generateSQL(
  question: string,
  context?: {
    websiteId: string;
    previousMessages?: ChatMessage[];
  }
): Promise<AIQueryResponse> {
  const apiKey = import.meta.env.VITE_DASHSCOPE_API_KEY;

  const systemPrompt = `你是一个专业的数据分析师，擅长将自然语言问题转换为MySQL查询语句。

数据库表结构：
- website_event: 事件表（PV、页面浏览）
- session: 会话表（UV、访客信息）
- website: 项目表（网站配置）
- error_list: 错误表（JS/API错误）
- event_dictionary: 埋点字典（P0/P1/P2优先级）

请根据用户问题生成SQL查询语句，并提供简洁的说明。
只生成SELECT查询，不要生成任何写操作。

返回JSON格式：
{
  "sql": "SELECT ...",
  "explanation": "SQL说明",
  "insights": "预期结果描述"
}`;

  const requestBody = {
    model: 'qwen-plus',  // Qwen3.5-Plus
    input: {
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: question,
        },
      ],
    },
    parameters: {
      result_format: 'message',
    },
  };

  const response = await fetch(DASHSCOPE_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error('AI服务调用失败');
  }

  const data = await response.json();
  const aiResponse = data.output.choices[0].message.content;

  // 解析AI返回的JSON
  try {
    return JSON.parse(aiResponse);
  } catch (error) {
    // 如果AI返回的不是标准JSON，尝试提取
    return {
      sql: '/* 提取的SQL */',
      explanation: '/* SQL说明 */',
      insights: aiResponse,
    };
  }
}
```
// src/lib/ai-service.ts
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true, // 仅开发环境
});

export async function generateSQL(
  question: string,
  context?: {
    websiteId: string;
    previousMessages?: ChatMessage[];
  }
): Promise<AIQueryResponse> {
  const systemPrompt = `你是一个专业的数据分析师，擅长将自然语言问题转换为MySQL查询语句。

数据库表结构：
- website_event: 事件表（PV、页面浏览）
- session: 会话表（UV、访客信息）
- website: 项目表（网站配置）
- error_list: 错误表（JS/API错误）
- event_dictionary: 埋点字典（P0/P1/P2优先级）

请根据用户问题生成SQL查询语句，并提供简洁的说明。
只生成SELECT查询，不要生成任何写操作。`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: question,
      },
    ],
  });

  // 解析AI响应，提取SQL和说明
  const content = response.content[0].text;
  // TODO: 解析结构化响应

  return {
    sql: '/* 提取的SQL */',
    explanation: '/* SQL说明 */',
  };
}
```

---

## 6. 状态管理设计

### 6.1 会话状态（Zustand）

```typescript
// src/store/ai-analysis.ts
import { create } from 'zustand';

interface AIAnalysisStore {
  sessions: Record<string, AIAnalysisSession>;
  currentSessionId: string | null;

  createSession: (websiteId: string) => string;
  addMessage: (sessionId: string, message: ChatMessage) => void;
  clearSession: (sessionId: string) => void;
}

export const useAIAnalysisStore = create<AIAnalysisStore>((set) => ({
  sessions: {},
  currentSessionId: null,

  createSession: (websiteId) => {
    const sessionId = `session_${Date.now()}`;
    set((state) => ({
      sessions: {
        ...state.sessions,
        [sessionId]: {
          id: sessionId,
          websiteId,
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      },
      currentSessionId: sessionId,
    }));
    return sessionId;
  },

  addMessage: (sessionId, message) => {
    set((state) => ({
      sessions: {
        ...state.sessions,
        [sessionId]: {
          ...state.sessions[sessionId],
          messages: [...state.sessions[sessionId].messages, message],
          updatedAt: Date.now(),
        },
      },
    }));
  },

  clearSession: (sessionId) => {
    set((state) => {
      const { [sessionId]: _, ...rest } = state.sessions;
      return { sessions: rest };
    });
  },
}));
```

### 6.2 查询历史（数据库持久化）

```typescript
// src/lib/query-history.ts

/**
 * 保存查询历史到数据库
 * 使用双表结构：主表存储列表信息，详情表存储完整数据
 */
export async function saveQueryHistory(
  history: Omit<QueryHistory, 'historyId' | 'createdAt' | 'updatedAt'>,
  detail: Omit<QueryHistoryDetail, 'detailId' | 'historyId' | 'createdAt'>
) {
  const response = await fetch('/api/ai-query-history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ history, detail }),
  });

  if (!response.ok) throw new Error('保存查询历史失败');
  return response.json();
}

/**
 * 获取查询历史列表（仅主表数据，用于侧边栏快速加载）
 */
export async function getQueryHistory(
  websiteId: string,
  userId: string,
  limit = 50
): Promise<QueryHistory[]> {
  const params = new URLSearchParams({
    websiteId,
    userId,
    limit: limit.toString(),
  });

  const response = await fetch(`/api/ai-query-history?${params}`);
  if (!response.ok) throw new Error('获取查询历史失败');
  return response.json();
}

/**
 * 获取查询历史详细记录
 */
export async function getQueryHistoryDetails(
  historyId: string
): Promise<QueryHistoryDetail[]> {
  const response = await fetch(`/api/ai-query-history/${historyId}/details`);
  if (!response.ok) throw new Error('获取查询详情失败');
  return response.json();
}

/**
 * 软删除查询历史
 */
export async function deleteQueryHistory(historyId: string) {
  const response = await fetch(`/api/ai-query-history/${historyId}`, {
    method: 'DELETE',
  });

  if (!response.ok) throw new Error('删除查询历史失败');
  return response.json();
}
```

**数据库表结构**：详见 [ai-query-history-schema.sql](../../trace-pilot-serve/dbsql/ai-query-history-schema.sql)

**后端API接口**（RESTful风格）：详见 [ai-query-history-api.md](../../trace-pilot-serve/docs/ai-query-history-api.md)
- `POST /api/ai-query-history` - 创建查询历史
- `GET /api/ai-query-history?websiteId=xxx&userId=yyy` - 获取历史列表
- `GET /api/ai-query-history/:historyId` - 获取单条历史记录
- `GET /api/ai-query-history/:historyId/details` - 获取详细记录
- `DELETE /api/ai-query-history/:historyId` - 软删除历史记录
```

---

## 7. 路由和导航集成

### 7.1 路由配置

```typescript
// src/App.tsx

// 添加路由
<Route
  path="/websites/:websiteId/ai-analysis"
  element={<AIAnalysisPage />}
/>
```

### 7.2 导航菜单

```typescript
// src/app/(main)/websites/[websiteId]/WebsiteNav.tsx

// 在items数组中添加
{
  label: formatMessage(labels.tools), // "工具"
  items: [
    {
      id: 'ai-analysis',
      label: 'AI数据分析',
      icon: <Sparkles />, // 使用lucide-react的Sparkles图标
      path: renderPath('/ai-analysis'),
    },
  ],
}
```

---

## 8. 环境配置

### 8.1 环境变量

```bash
# .env.local
VITE_ADHOC_QUERY_SECRET=e1dfb7568f1da3dda12b2b7c9542dfbedc5d64f5fd88615796e99815ff9b50a1
VITE_ANTHROPIC_API_KEY=sk-ant-xxx # Claude API密钥
```

### 8.2 环境识别逻辑

```typescript
// src/lib/env-utils.ts

export function getAdhocQueryUrl(): string {
  const origin = window.location.origin;
  // 替换端口为80（或移除端口）
  const baseUrl = origin.replace(/:\d+$/, ':80');
  return `${baseUrl}/api/admin/query`;
}

export function getAdhocQueryKey(): string {
  return import.meta.env.VITE_ADHOC_QUERY_SECRET;
}
```

---

## 9. 错误处理

### 9.1 错误类型

```typescript
export enum AIAnalysisErrorType {
  AI_SERVICE_ERROR = 'AI_SERVICE_ERROR',       // AI服务错误
  QUERY_EXECUTION_ERROR = 'QUERY_EXECUTION_ERROR', // 查询执行错误
  INVALID_SQL = 'INVALID_SQL',                 // 无效SQL
  NETWORK_ERROR = 'NETWORK_ERROR',             // 网络错误
  AUTH_ERROR = 'AUTH_ERROR',                   // 鉴权错误
}

export class AIAnalysisError extends Error {
  constructor(
    public type: AIAnalysisErrorType,
    message: string,
    public details?: any
  ) {
    super(message);
  }
}
```

### 9.2 错误处理策略

```typescript
// src/components/ai/ErrorDisplay.tsx

export function ErrorDisplay({ error }: { error: AIAnalysisError }) {
  const errorMessages = {
    [AIAnalysisErrorType.AI_SERVICE_ERROR]: 'AI服务暂时不可用，请稍后重试',
    [AIAnalysisErrorType.QUERY_EXECUTION_ERROR]: '查询执行失败，请检查SQL语句',
    [AIAnalysisErrorType.INVALID_SQL]: 'SQL语句格式不正确',
    [AIAnalysisErrorType.NETWORK_ERROR]: '网络连接失败，请检查网络',
    [AIAnalysisErrorType.AUTH_ERROR]: '鉴权失败，请联系管理员',
  };

  return (
    <Alert type="error">
      <Text>{errorMessages[error.type]}</Text>
      {error.details && (
        <Text size="sm" color="muted">{error.details}</Text>
      )}
    </Alert>
  );
}
```

---

## 10. 性能优化

### 10.1 优化策略

| 优化点 | 方案 | 预期效果 |
|--------|------|---------|
| 大数据量渲染 | 虚拟滚动（react-window） | 支持5000+行数据流畅展示 |
| SQL高亮 | 按需加载highlight.js语言包 | 减少初始包体积 |
| 历史记录 | 分页加载+虚拟滚动 | 支持50+条历史记录 |
| AI响应 | 流式响应（SSE） | 提升用户体验 |
| 查询缓存 | React Query缓存 | 减少重复请求 |

### 10.2 代码分割

```typescript
// 懒加载AI分析页面
const AIAnalysisPage = lazy(() => import('./ai-analysis/AIAnalysisPage'));

// 懒加载highlight.js
const loadHighlightJS = () => import('highlight.js/lib/core');
```

---

## 11. 测试策略

### 11.1 单元测试

```typescript
// src/components/ai/__tests__/SQLPreview.test.tsx

describe('SQLPreview', () => {
  it('should highlight SQL correctly', () => {
    const sql = 'SELECT * FROM users';
    render(<SQLPreview sql={sql} />);
    expect(screen.getByText(/SELECT/)).toBeInTheDocument();
  });
});
```

### 11.2 集成测试

```typescript
// src/app/(main)/websites/[websiteId]/ai-analysis/__tests__/AIAnalysisPage.test.tsx

describe('AIAnalysisPage', () => {
  it('should send message and display result', async () => {
    render(<AIAnalysisPage websiteId="test-id" />);

    const input = screen.getByPlaceholderText('输入问题...');
    fireEvent.change(input, { target: { value: '查询PV数据' } });
    fireEvent.click(screen.getByText('发送'));

    await waitFor(() => {
      expect(screen.getByText(/SELECT/)).toBeInTheDocument();
    });
  });
});
```

---

## 12. 部署和发布

### 12.1 构建配置

```typescript
// vite.config.ts

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // 无需单独打包AI SDK，使用原生fetch
          'highlight': ['highlight.js'],
          'markdown': ['react-markdown'],
        },
      },
    },
  },
});
```

### 12.2 环境变量配置

| 环境 | VITE_ADHOC_QUERY_SECRET | VITE_DASHSCOPE_API_KEY |
|------|------------------------|------------------------|
| local | (见.env) | sk-7380d87400b04504b55886206dd08867 |
| pre | (见.env.pre) | sk-7380d87400b04504b55886206dd08867 |
| prod | (见.env.prod) | sk-7380d87400b04504b55886206dd08867 |

---

## 13. 安全考虑

### 13.1 安全措施

1. **API密钥保护**
   - ADHOC_QUERY_SECRET和DASHSCOPE_API_KEY不提交到代码库
   - 使用环境变量注入
   - 生产环境使用不同的密钥（如需要）

2. **SQL注入防护**
   - 后端已实现只读SQL校验
   - 前端不直接拼接SQL
   - AI生成的SQL需要用户确认

3. **数据脱敏**
   - 敏感字段（手机号、身份证）自动脱敏
   - 支持配置脱敏规则

4. **权限控制**
   - 基于Website级别的访问控制
   - 查询历史按用户和项目隔离存储

5. **AI服务安全**
   - 使用阿里云DashScope官方API
   - API密钥通过环境变量配置
   - 请求和响应日志记录

---

## 14. 监控和日志

### 14.1 关键指标

- AI响应时间
- 查询执行时间
- 错误率
- 用户活跃度

### 14.2 日志记录

```typescript
// src/lib/analytics.ts

export function logAIQuery(event: {
  question: string;
  sql: string;
  executionTime: number;
  resultCount: number;
  error?: string;
}) {
  // 发送到分析平台
  console.log('[AI Query]', event);
}
```

---

## 15. 后续优化方向

### V1.1 增强功能
- [ ] 支持导出查询结果（CSV/Excel）
- [ ] 支持收藏常用查询
- [ ] 支持查询模板
- [ ] 支持多表关联查询提示

### V1.2 性能优化
- [ ] 实现查询结果缓存
- [ ] 优化大数据量渲染
- [ ] 实现流式AI响应

### V2.0 数据创建
- [ ] 支持创建埋点事件
- [ ] 支持创建转化目标
- [ ] 支持创建漏斗分析

---

**文档版本**：V1.0
**最后更新**：2026-03-13
**维护人**：前端开发团队
