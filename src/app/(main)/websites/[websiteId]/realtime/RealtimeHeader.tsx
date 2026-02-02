import { useMessages } from '@/components/hooks';
import { MetricCard } from '@/components/metrics/MetricCard';
import { MetricsBar } from '@/components/metrics/MetricsBar';

export function RealtimeHeader({ data }: { data: any }) {
  const { formatMessage, labels } = useMessages();
  const { totals }: any = data || { totals: {} };

  return (
    <MetricsBar>
      <MetricCard label={formatMessage(labels.views)} value={totals?.views || 0} />
      <MetricCard label={formatMessage(labels.visitors)} value={totals?.visitors || 0} />
      <MetricCard label={formatMessage(labels.events)} value={totals?.events || 0} />
      <MetricCard label={formatMessage(labels.countries)} value={totals?.countries || 0} />
    </MetricsBar>
  );
}
