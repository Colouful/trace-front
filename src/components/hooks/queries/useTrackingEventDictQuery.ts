import type { ReactQueryOptions } from '@/lib/types';
import { useApi } from '../useApi';

export interface TrackingEventDictItem {
  event_key?: string;
  zh_name?: string;
  en_name?: string;
  eventKey?: string;
  zhName?: string;
  enName?: string;
}

export function useTrackingEventDictQuery(
  websiteId: string,
  params?: { status?: string; updated_after?: string | number },
  options?: ReactQueryOptions<TrackingEventDictItem[]>,
) {
  const { get, useQuery } = useApi();

  return useQuery<TrackingEventDictItem[]>({
    queryKey: ['tracking:dict:events', { websiteId, ...params }],
    queryFn: () =>
      get('/tracking/dict/events', {
        website_id: websiteId,
        ...params,
      }),
    enabled: !!websiteId,
    ...options,
  });
}
