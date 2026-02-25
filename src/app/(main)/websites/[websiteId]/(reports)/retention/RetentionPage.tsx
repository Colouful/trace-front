import { Column } from '@umami/react-zen';
import { endOfMonth, startOfMonth } from 'date-fns';
import { WebsiteControls } from '@/app/(main)/websites/[websiteId]/WebsiteControls';
import { useDateRange } from '@/components/hooks';
import { SESSION_FILTER_FIELDS } from '@/lib/constants';
import { Retention } from './Retention';

export function RetentionPage({ websiteId }: { websiteId: string }) {
  const {
    dateRange: { startDate },
  } = useDateRange();

  const monthStartDate = startOfMonth(startDate);
  const monthEndDate = endOfMonth(startDate);

  return (
    <Column gap>
      <span><span style={{ fontWeight: 'bold' }}>留存分析：</span><span>通过追踪用户回访频率来衡量网站粘性。这项分析能够提供用户随时间推移持续访问网站的数据，帮助您了解并提升用户的长期忠诚度</span></span>
      <span><span style={{ fontWeight: 'bold' }}> 一句话：</span>图表细分为每日独立访客数量，以及这些用户在首次访问后特定日期的回访频率。</span>
      <WebsiteControls websiteId={websiteId} allowDateFilter={false} allowMonthFilter includeFields={SESSION_FILTER_FIELDS} />
      <Retention websiteId={websiteId} startDate={monthStartDate} endDate={monthEndDate} />
    </Column>
  );
}
