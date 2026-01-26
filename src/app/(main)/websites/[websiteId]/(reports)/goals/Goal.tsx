import { useState } from 'react';
import { Button, Column, Dialog, Grid, Icon, ProgressBar, Row, Text } from '@umami/react-zen';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { useMessages, useResultQuery } from '@/components/hooks';
import { File, User } from '@/components/icons';
import { ReportEditButton } from '@/components/input/ReportEditButton';
import { Lightning } from '@/components/svg';
import { formatLongNumber } from '@/lib/format';
import { GoalEditForm } from './GoalEditForm';
import { GoalUsersModal } from './GoalUsersModal';
import { getGoalUsers } from './goalUsers';

export interface GoalProps {
  id: string;
  name: string;
  type: string;
  parameters: {
    name: string;
    type: string;
    value: string;
  };
  websiteId: string;
  startDate: Date;
  endDate: Date;
}

export type GoalData = { num: number; total: number };

export function Goal({ id, name, type, parameters, websiteId, startDate, endDate }: GoalProps) {
  const { formatMessage, labels } = useMessages();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data, error, isLoading, isFetching } = useResultQuery<GoalData>(type, {
    websiteId,
    startDate,
    endDate,
    ...parameters,
  });
  const isPage = parameters?.type === 'path';

  // 确保即使没有数据也显示内容（显示转化率为 0%）
  const goalData: GoalData = data || { num: 0, total: 0,};
  console.log('goalData11111', goalData);
  const { convertedUsers, allUsers, convertedCount, allCount } = getGoalUsers(goalData);
  console.log('convertedUsers11111', convertedUsers);
  console.log('allUsers11111', allUsers);
  return (
    <LoadingPanel data={goalData} isLoading={isLoading} isFetching={isFetching} error={error} isEmpty={false}>
      <Grid gap>
          <Grid columns="1fr auto" gap>
            <Column gap>
              <Row>
                <Text size="4" weight="bold">
                  {name}
                </Text>
              </Row>
            </Column>
            <Column>
              <ReportEditButton id={id} name={name} type={type}>
                {({ close }) => {
                  return (
                    <Dialog
                      title={formatMessage(labels.goal)}
                      variant="sheet"
                      style={{ minHeight: 300, minWidth: 400 }}
                    >
                      <GoalEditForm id={id} websiteId={websiteId} onClose={close} />
                    </Dialog>
                  );
                }}
              </ReportEditButton>
            </Column>
          </Grid>
          <Row alignItems="center" justifyContent="space-between" gap>
            <Text color="muted">
              {formatMessage(isPage ? labels.viewedPage : labels.triggeredEvent)}
            </Text>
            <Text color="muted">{formatMessage(labels.conversionRate)}</Text>
          </Row>
          <Row alignItems="center" justifyContent="space-between" gap>
            <Row alignItems="center" gap>
              <Icon>{parameters.type === 'path' ? <File /> : <Lightning />}</Icon>
              <Text>{parameters.value}</Text>
            </Row>
            <Button
              variant="zero"
              onPress={() => setIsModalOpen(true)}
              style={{ padding: 0, justifyContent: 'flex-start' }}
            >
              <Row alignItems="center" gap>
                <Icon>
                  <User />
                </Icon>
                <Text title={`${goalData.num} / ${goalData.total}`}>{`${formatLongNumber(
                  goalData.num,
                )} / ${formatLongNumber(goalData.total)}`}</Text>
              </Row>
            </Button>
          </Row>
          <Row alignItems="center" gap="6">
            <ProgressBar
              value={goalData.num || 0}
              minValue={0}
              maxValue={goalData.total || 1}
              style={{ width: '100%' }}
            />
            <Text weight="bold" size="7">
              {goalData.total ? Math.round((+goalData.num / +goalData.total) * 100) : '0'}%
            </Text>
          </Row>
          <GoalUsersModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            convertedUsers={convertedUsers}
            allUsers={allUsers}
            convertedCount={convertedCount}
            allCount={allCount}
            goalName={name}
            websiteId={websiteId}
          />
        </Grid>
    </LoadingPanel>
  );
}
