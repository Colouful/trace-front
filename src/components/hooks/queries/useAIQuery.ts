/**
 * AI查询Hook
 * 封装AI生成SQL和执行查询的完整流程
 */

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { generateSQL, generateInsights } from '@/lib/ai-service';
import { useAdhocQuery } from './useAdhocQuery';
import { saveQueryHistory } from '@/lib/query-history';
import { useAIAnalysisStore } from '@/store/ai-analysis';
import type { ChatMessage, AIQueryResponse } from '@/types/ai';

interface UseAIQueryOptions {
  websiteId: string;
  userId: string;
  onSuccess?: (result: any) => void;
  onError?: (error: Error) => void;
}

export function useAIQuery({ websiteId, userId, onSuccess, onError }: UseAIQueryOptions) {
  const queryClient = useQueryClient();
  const [isGeneratingSQL, setIsGeneratingSQL] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const { executeQueryAsync } = useAdhocQuery();

  /**
   * 执行完整的AI查询流程
   * 1. 生成SQL
   * 2. 执行查询
   * 3. 生成洞察（若传入 assistantMessageId 则流式更新该条消息内容）
   * 4. 保存历史
   * @param sessionId 可选，同一对话内多轮共用，用于按会话恢复
   */
  const executeAIQuery = async (
    question: string,
    previousMessages?: ChatMessage[],
    assistantMessageId?: string,
    sessionId?: string | null
  ): Promise<{
    aiResponse: AIQueryResponse;
    queryResult: any;
    insights: string;
  }> => {
    try {
      // Step 1: 生成SQL（支持流式更新 metadata.sql）
      setIsGeneratingSQL(true);
      const aiResponse = await generateSQL(question, websiteId, previousMessages, assistantMessageId ? {
        onSqlChunk: (partialSql) => {
          const state = useAIAnalysisStore.getState();
          const current = state.messages.find((m) => m.id === assistantMessageId);
          state.updateMessage(assistantMessageId!, {
            metadata: { ...current?.metadata, sql: partialSql },
          });
        },
      } : undefined);
      setIsGeneratingSQL(false);

      // Step 2: 执行查询（后端统一包装为 { data: { data, total, pageNum, pageSize }, code, message }）
      const startTime = Date.now();
      const raw = await executeQueryAsync({
        query: aiResponse.sql,
        pageNum: 1,
        pageSize: 100,
      });
      const payload = (raw as { data?: { data?: unknown[]; total?: number; pageNum?: number; pageSize?: number } } | undefined)?.data ?? {};
      const queryResult = {
        data: Array.isArray(payload.data) ? payload.data : [],
        total: payload.total ?? 0,
        pageNum: payload.pageNum ?? 1,
        pageSize: payload.pageSize ?? 100,
      };
      const executionTime = Date.now() - startTime;

      // Step 3: 生成洞察（流式；若传入 assistantMessageId 则边收边更新 UI）
      setIsGeneratingInsights(true);
      const updateMessage = assistantMessageId
        ? useAIAnalysisStore.getState().updateMessage
        : undefined;
      const insights = await generateInsights(
        question,
        aiResponse.sql,
        queryResult.data,
        updateMessage
          ? { onChunk: (content) => updateMessage(assistantMessageId!, { content }) }
          : undefined
      );
      setIsGeneratingInsights(false);

      // Step 4: 保存历史记录
      await saveQueryHistory(
        {
          websiteId,
          userId,
          ...(sessionId != null && sessionId !== '' ? { sessionId } : {}),
          question,
          sqlPreview: aiResponse.sql.substring(0, 200),
          resultCount: queryResult.total || queryResult.data.length,
          executionTime,
        },
        {
          queryType: 'ai_generated',
          sqlStatement: aiResponse.sql,
          sqlExplanation: aiResponse.explanation,
          resultSummary: {
            total: queryResult.total,
            pageNum: queryResult.pageNum,
            pageSize: queryResult.pageSize,
          },
          aiInsights: insights,
          status: 'success',
          executionTime,
        }
      );
      queryClient.invalidateQueries({ queryKey: ['queryHistory', websiteId, userId] });

      onSuccess?.({ aiResponse, queryResult, insights });

      return { aiResponse, queryResult, insights };
    } catch (error) {
      setIsGeneratingSQL(false);
      setIsGeneratingInsights(false);

      const err = error instanceof Error ? error : new Error('未知错误');
      onError?.(err);

      // 保存失败记录
      try {
        await saveQueryHistory(
          {
            websiteId,
            userId,
            ...(sessionId != null && sessionId !== '' ? { sessionId } : {}),
            question,
            resultCount: 0,
            executionTime: 0,
          },
          {
            queryType: 'ai_generated',
            sqlStatement: '',
            errorMessage: err.message,
            status: 'failed',
            executionTime: 0,
          }
        );
        queryClient.invalidateQueries({ queryKey: ['queryHistory', websiteId, userId] });
      } catch (saveError) {
        console.error('保存失败记录出错:', saveError);
      }

      throw err;
    }
  };

  return {
    executeAIQuery,
    isGeneratingSQL,
    isGeneratingInsights,
    isLoading: isGeneratingSQL || isGeneratingInsights,
  };
}
