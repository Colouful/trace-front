import { Column } from '@umami/react-zen';
import { WebsiteControls } from '@/app/(main)/websites/[websiteId]/WebsiteControls';
import { Panel } from '@/components/common/Panel';
import { SegmentsDataTable } from './SegmentsDataTable';

export function SegmentsPage({ websiteId }) {
  return (
    <Column gap="3">
      <WebsiteControls websiteId={websiteId} allowFilter={false} allowDateFilter={false} />
      <Panel>
      <span>
        <span style={{ fontWeight: 'bold' }}>用户细分：</span>
        根据共同属性或行为对用户进行分组
        <br />
        <span><span style={{ fontWeight: 'bold' }}> 一句话：</span>允许您保存常用筛选条件，以便快速重新应用，无需每次都重新设置条件</span>
        </span>
        <SegmentsDataTable websiteId={websiteId} />
      </Panel>
    </Column>
  );
}
