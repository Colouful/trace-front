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
          <span style={{ fontWeight: 'bold' }}>同期群分析：</span>将用户按首次访问时间划分为多个时段群体，分析各时段的访客、访问、页面浏览及质量指标，支持多时段交叉对比，用于分析用户行为变化及优化策略。
          <br />
          <span><span style={{ fontWeight: 'bold' }}> 一句话：</span>同期群帮您看清“同一批新用户”的长期表现，让留存问题和优化效果一目了然。</span>
        </span>
        <CohortsDataTable websiteId={websiteId} />
      </Panel>
    </Column>
  );
}
