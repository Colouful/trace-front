import type { ReactQueryOptions } from '@/lib/types';
import { useApi } from '../useApi';

export function useTrackingEventQuery(
  websiteId: string,
  id?: string | number | null,
  options?: ReactQueryOptions<any>,
) {
  const { get, useQuery } = useApi();

  return useQuery({
    queryKey: ['tracking:event', { websiteId, id }],
    queryFn: () => get(`/tracking/events/${id}`, { website_id: websiteId }),
    enabled: !!websiteId && !!id,
    ...options,
  });
}
