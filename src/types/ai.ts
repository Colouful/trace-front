/**
 * AI数据分析相关类型定义
 */

// 聊天消息类型
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  type: 'text' | 'query' | 'result';
  metadata?: {
    sql?: string;
    sqlExplanation?: string;
    queryResult?: QueryResult;
    error?: string;
  };
}

// 查询结果类型
export interface QueryResult {
  data: any[];
  total?: number;
  pageNum?: number;
  pageSize?: number;
  executionTime?: number;
}

// 查询历史主表类型（用于列表展示）
export interface QueryHistory {
  historyId: string;
  websiteId: string;
  userId: string;
  sessionId?: string | null;
  title?: string;
  question: string;
  sqlPreview?: string;
  resultCount: number;
  executionTime: number;
  createdAt: string;
  updatedAt: string;
}

// 查询历史详情表类型（用于详细记录）
export interface QueryHistoryDetail {
  detailId: string;
  historyId: string;
  queryType: string;
  sqlStatement: string;
  sqlExplanation?: string;
  parameters?: Record<string, any>;
  resultSummary?: Record<string, any>;
  aiInsights?: string;
  errorMessage?: string;
  status: 'success' | 'failed' | 'timeout';
  executionTime: number;
  createdAt: string;
}

// AI分析会话类型
export interface AIAnalysisSession {
  id: string;
  websiteId: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

// AI服务响应类型
export interface AIQueryResponse {
  sql: string;
  explanation: string;
  insights?: string;
}

// 即席查询请求类型
export interface AdhocQueryRequest {
  query: string;
  pageNum?: number;
  pageSize?: number;
}

// 即席查询响应类型（不分页）
export interface AdhocQueryResponse {
  data: any[];
}

// 即席查询响应类型（分页）
export interface AdhocQueryPagedResponse {
  data: any[];
  total: number;
  pageNum: number;
  pageSize: number;
}

// AI分析错误类型
export enum AIAnalysisErrorType {
  AI_SERVICE_ERROR = 'AI_SERVICE_ERROR',
  QUERY_EXECUTION_ERROR = 'QUERY_EXECUTION_ERROR',
  INVALID_SQL = 'INVALID_SQL',
  NETWORK_ERROR = 'NETWORK_ERROR',
  AUTH_ERROR = 'AUTH_ERROR',
}

// AI分析错误类
export class AIAnalysisError extends Error {
  constructor(
    public type: AIAnalysisErrorType,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AIAnalysisError';
  }
}
