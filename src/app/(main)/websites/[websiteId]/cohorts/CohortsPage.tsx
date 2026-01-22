import { Column } from '@umami/react-zen';
import { WebsiteControls } from '@/app/(main)/websites/[websiteId]/WebsiteControls';
import { Panel } from '@/components/common/Panel';
import { CohortsDataTable } from './CohortsDataTable';

export function CohortsPage({ websiteId }) {
  return (
    <Column gap="3">
      <WebsiteControls websiteId={websiteId} allowFilter={false} allowDateFilter={false} />
      <Panel>
        <span>
          <span style={{ fontWeight: 'bold' }}>用户群组：</span>通过分析用户群组随时间的变化，帮助您跟踪用户留存率、绩效和长期趋势
          <br />
          <span><span style={{ fontWeight: 'bold' }}> 一句话：</span>允许您根据用户在选定日期范围内执行的特定操作（例如访问 URL 或触发事件）将用户分组。这样，您可以轻松跟踪和比较不同用户群组随时间推移的行为模式，从而更有效地发现趋势并衡量用户参与度</span>
        </span>
        <CohortsDataTable websiteId={websiteId} />
      </Panel>
    </Column>
  );
}
