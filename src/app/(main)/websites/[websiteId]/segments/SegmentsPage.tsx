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
        <span style={{ fontWeight: 'bold' }}>细分标签：</span>
        依据单一或多个维度对全量流量进行分层聚合，呈现各层级在访客、访问、页面浏览、跳出率、访问时长等核心指标上的差异，支持多条件筛选与交叉对比，用于定位高价值或异常流量子集。
        <br />
        <span><span style={{ fontWeight: 'bold' }}> 一句话：</span>您可以像给用户贴便利贴一样，把访客按“从哪里来、用什么设备、看了什么页面、点了什么按钮”等条件自由组合，做成一个个“标签”。</span>
        </span>
        <SegmentsDataTable websiteId={websiteId} />
      </Panel>
    </Column>
  );
}
