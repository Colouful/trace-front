import { useState } from 'react';
import { Button, Column, Grid, Icon, Row, Text } from '@umami/react-zen';
import { WebsiteControls } from '@/app/(main)/websites/[websiteId]/WebsiteControls';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { Panel } from '@/components/common/Panel';
import { SectionHeader } from '@/components/common/SectionHeader';
import { useDateRange, useReportsQuery } from '@/components/hooks';
import { Grid3x3, List } from '@/components/icons';
import { Goal } from './Goal';
import { GoalAddButton } from './GoalAddButton';
import { GoalList } from './GoalList';

type ViewMode = 'card' | 'list';

export function GoalsPage({ websiteId }: { websiteId: string }) {
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const { data, isLoading, error } = useReportsQuery({ websiteId, type: 'goal' });
  const {
    dateRange: { startDate, endDate },
  } = useDateRange();

  return (
    <Column gap>
      <span><span style={{ fontWeight: 'bold' }}>转化目标：</span><span>选择要跟踪的浏览页面或触发事件。该功能将显示在指定日期范围内，完成该操作的用户占总用户数的转化率。</span></span>
      <WebsiteControls websiteId={websiteId} />
      <SectionHeader
        title=""
        leftChildren={
          <Button
            variant="zero"
            onPress={() => setViewMode(viewMode === 'card' ? 'list' : 'card')}
            // title={viewMode === 'card' ? '切换到列表视图' : '切换到卡片视图'}
            style={{ marginRight: '8px' }}
          >
            <Row gap="2" alignItems="center">
              <Icon size="sm">
                {viewMode === 'card' ? <List /> : <Grid3x3 />}
              </Icon>
              <Text size="2" color="muted">
                {viewMode === 'card' ? '列表' : '卡片'}
              </Text>
            </Row>
          </Button>
        }
      >
        <GoalAddButton websiteId={websiteId} />
      </SectionHeader>
      <LoadingPanel data={data} isLoading={isLoading} error={error}>
        {data && (
          viewMode === 'card' ? (
            <Grid columns={{ xs: '1fr', md: '1fr 1fr' }} gap>
              {data.data.map((report: any) => (
                <Panel key={report.id}>
                  <Goal {...report} startDate={startDate} endDate={endDate} />
                </Panel>
              ))}
            </Grid>
          ) : (
            <GoalList
              goals={data.data}
              startDate={startDate}
              endDate={endDate}
            />
          )
        )}
      </LoadingPanel>
    </Column>
  );
}
