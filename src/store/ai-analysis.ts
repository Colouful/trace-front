/**
 * AI分析状态管理
 * 使用Zustand管理聊天消息、查询状态等
 */

import { create } from 'zustand';
import type { ChatMessage, QueryHistory } from '@/types/ai';

interface AIAnalysisState {
  // 当前会话消息
  messages: ChatMessage[];

  // 查询历史列表
  historyList: QueryHistory[];

  // 当前会话ID（同一对话内多轮共用，清空对话时生成新 ID）
  currentSessionId: string | null;

  // 当前选中的历史记录ID 或 选中的会话ID（用于侧栏高亮）
  selectedHistoryId: string | null;

  // 加载状态
  isLoading: boolean;

  // 错误信息
  error: string | null;

  // Actions
  addMessage: (message: ChatMessage) => void;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  clearMessages: () => void;
  setHistoryList: (list: QueryHistory[]) => void;
  addHistoryItem: (item: QueryHistory) => void;
  removeHistoryItem: (historyId: string) => void;
  setCurrentSessionId: (id: string | null) => void;
  setSelectedHistoryId: (id: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAIAnalysisStore = create<AIAnalysisState>((set) => ({
  messages: [],
  historyList: [],
  currentSessionId: null,
  selectedHistoryId: null,
  isLoading: false,
  error: null,

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  updateMessage: (id, updates) =>
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.id === id ? { ...msg, ...updates } : msg
      ),
    })),

  clearMessages: () =>
    set({
      messages: [],
      selectedHistoryId: null,
      error: null,
    }),

  setCurrentSessionId: (id) =>
    set({
      currentSessionId: id,
    }),

  setHistoryList: (list) =>
    set({
      historyList: list,
    }),

  addHistoryItem: (item) =>
    set((state) => ({
      historyList: [item, ...state.historyList],
    })),

  removeHistoryItem: (historyId) =>
    set((state) => ({
      historyList: state.historyList.filter((item) => item.historyId !== historyId),
      selectedHistoryId:
        state.selectedHistoryId === historyId ? null : state.selectedHistoryId,
    })),

  setSelectedHistoryId: (id) =>
    set({
      selectedHistoryId: id,
    }),

  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),

  setError: (error) =>
    set({
      error,
    }),
}));
