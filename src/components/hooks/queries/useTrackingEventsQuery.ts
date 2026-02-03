import type { ReactQueryOptions, PageResult } from '@/lib/types';
import { useModified } from '../useModified';
import { useApi } from '../useApi';

export interface TrackingEventsQueryParams {
  website_id: string;
  page?: number;
  page_size?: number;
  keyword?: string;
  status?: string;
  event_type?: string;
}

export interface TrackingEventRow {
  id?: string | number;
  event_id?: string | number;
  eventId?: string | number;
  website_id?: string;
  websiteId?: string;
  event_key?: string;
  eventKey?: string;
  zh_name?: string;
  zhName?: string;
  en_name?: string;
  enName?: string;
  description?: string;
  page_code?: string;
  pageCode?: string;
  module_code?: string;
  moduleCode?: string;
  event_type?: string;
  eventType?: string;
  priority?: string | number;
  owner?: string;
  version?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  created_at?: string;
  updated_at?: string;
}

export function useTrackingEventsQuery(
  params: TrackingEventsQueryParams,
  options?: ReactQueryOptions<PageResult<TrackingEventRow[]>>,
) {
  const { get, useQuery } = useApi();
  const { modified } = useModified('tracking:events');

  return useQuery<PageResult<TrackingEventRow[]>>({
    queryKey: ['tracking:events', params, modified],
    queryFn: () => get('/tracking/events', params),
    enabled: !!params?.website_id,
    ...options,
  });
}
