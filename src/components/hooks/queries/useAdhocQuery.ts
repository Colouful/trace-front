/**
 * 即席查询Hook
 * 封装即席查询API调用逻辑
 */

import { useMutation } from '@tanstack/react-query';
import { getAdhocQueryUrl, getAdhocQueryKey } from '@/lib/env-utils';
import type { AdhocQueryRequest, AdhocQueryPagedResponse } from '@/types/ai';

/**
 * 执行即席查询
 */
async function executeAdhocQuery(
  request: AdhocQueryRequest
): Promise<AdhocQueryPagedResponse> {
  const url = getAdhocQueryUrl();
  const apiKey = getAdhocQueryKey();

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Adhoc-Query-Key': apiKey,
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`查询执行失败: ${response.status} ${errorText}`);
  }

  return response.json();
}

/**
 * 即席查询Hook
 */
export function useAdhocQuery() {
  const mutation = useMutation({
    mutationFn: executeAdhocQuery,
  });

  return {
    executeQuery: mutation.mutate,
    executeQueryAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
    data: mutation.data,
    reset: mutation.reset,
  };
}
