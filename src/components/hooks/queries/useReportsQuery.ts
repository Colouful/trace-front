import type { ReactQueryOptions } from '@/lib/types';
import { useApi } from '../useApi';
import { useModified } from '../useModified';
import { usePagedQuery } from '../usePagedQuery';

export function useReportsQuery(
  { websiteId, type, pageSize }: { websiteId: string; type?: string; pageSize?: number },
  options?: ReactQueryOptions,
) {
  const { modified } = useModified(`reports:${type}`);
  const { get } = useApi();

  return usePagedQuery({
    queryKey: ['reports', { websiteId, type, pageSize, modified }],
    queryFn: async (params?: object) => get('/reports', { websiteId, type, pageSize, ...params }),
    enabled: !!websiteId && !!type,
    ...options,
  });
}
