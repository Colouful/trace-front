/**
 * 查询历史管理
 * 与后端API交互，实现数据库持久化存储
 */

import { httpGet, httpPost, httpDelete, httpPatch } from '@/lib/fetch';
import type { QueryHistory, QueryHistoryDetail } from '@/types/ai';

const API_BASE_URL = '/api/ai-query-history';

/**
 * 保存查询历史到数据库（双表结构）
 * @param history.sessionId 可选，同一对话内多轮共用同一 sessionId
 */
export async function saveQueryHistory(
  history: Omit<QueryHistory, 'historyId' | 'createdAt' | 'updatedAt'>,
  detail: Omit<QueryHistoryDetail, 'detailId' | 'historyId' | 'createdAt'>
): Promise<{ historyId: string; detailId: string }> {
  const response = await httpPost(API_BASE_URL, { history, detail });
  return response.data;
}

/** 按会话拉取的多轮历史项 */
export interface QueryHistorySessionItem {
  history: QueryHistory;
  detail: QueryHistoryDetail;
}

/**
 * 按会话拉取多轮历史（用于恢复完整对话）
 */
export async function getQueryHistoryBySession(
  sessionId: string
): Promise<QueryHistorySessionItem[]> {
  const response = await httpGet(`${API_BASE_URL}/session/${sessionId}`);
  const data = response.data;
  if (Array.isArray(data)) {
    return data;
  }
  if (data && typeof data === 'object' && Array.isArray(data.data)) {
    return data.data;
  }
  console.warn('getQueryHistoryBySession: unexpected response format', data);
  return [];
}

/**
 * 获取查询历史列表（仅主表数据）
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

  const response = await httpGet(`${API_BASE_URL}?${params}`);

  // 确保返回数组
  const data = response.data;
  if (Array.isArray(data)) {
    return data;
  }

  // 如果data是对象且包含data字段
  if (data && typeof data === 'object' && Array.isArray(data.data)) {
    return data.data;
  }

  // 默认返回空数组
  console.warn('getQueryHistory: unexpected response format', data);
  return [];
}

/**
 * 获取查询历史详情（包含完整SQL、结果等）
 * 后端返回 { code: 0, data: 详情对象, message }，需解包后返回详情对象
 */
export async function getQueryHistoryDetail(historyId: string): Promise<QueryHistoryDetail> {
  const response = await httpGet(`${API_BASE_URL}/${historyId}/detail`);
  const envelope = response.data;
  const code = envelope?.code;
  const isSuccess = code === 0 || code === '0';
  if (isSuccess && envelope?.data != null) {
    return envelope.data as QueryHistoryDetail;
  }
  return envelope as QueryHistoryDetail;
}

/**
 * 删除查询历史（软删除）
 */
export async function deleteQueryHistory(historyId: string): Promise<void> {
  await httpDelete(`${API_BASE_URL}/${historyId}`);
}

/**
 * 更新查询历史标题
 */
export async function updateQueryHistoryTitle(
  historyId: string,
  title: string
): Promise<void> {
  await httpPatch(`${API_BASE_URL}/${historyId}`, { title });
}
