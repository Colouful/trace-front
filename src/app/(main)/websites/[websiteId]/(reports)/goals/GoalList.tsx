import { useState } from 'react';
import { Button, Column, DataColumn, DataTable, Dialog, Icon, Row, Text } from '@umami/react-zen';
import { useMessages, useResultQuery } from '@/components/hooks';
import { File, User } from '@/components/icons';
import { ReportEditButton } from '@/components/input/ReportEditButton';
import { Lightning } from '@/components/svg';
import { formatLongNumber } from '@/lib/format';
import { GoalEditForm } from './GoalEditForm';
import { GoalUsersModal } from './GoalUsersModal';
import { getGoalUsers } from './goalUsers';
import type { GoalData } from './Goal';

interface GoalListProps {
  goals: Array<{
    id: string;
    name: string;
    type: string;
    websiteId: string;
    parameters: {
      name: string;
      type: string;
      value: string;
    };
  }>;
  startDate: Date;
  endDate: Date;
}

export function GoalList({ goals, startDate, endDate }: GoalListProps) {
  const { formatMessage, labels } = useMessages();

  return (
    <Column
      paddingY="6"
      paddingX={{ xs: '3', md: '6' }}
      border
      borderRadius="3"
      backgroundColor
      position="relative"
      height="900px"
      overflow="auto"
    >
      <DataTable data={goals} style={{ tableLayout: 'fixed', width: '100%' }}>
        <DataColumn
          id="name"
          label={formatMessage(labels.goal)}
          width="20%"
        >
          {(row: any) => <GoalNameCell goal={row} />}
        </DataColumn>
        <DataColumn
          id="conversion"
          label={formatMessage(labels.conversionRate)}
          align="start"
          width="20%"
        >
          {(row: any) => <GoalConversionCell goal={row} startDate={startDate} endDate={endDate} />}
        </DataColumn>
        <DataColumn
          id="type"
          label="类型"
          width="20%"
        >
          {(row: any) => <GoalTypeCell goal={row} />}
        </DataColumn>
        <DataColumn
          id="value"
          label="目标值"
          width="20%"
        >
          {(row: any) => <GoalValueCell goal={row} />}
        </DataColumn>
        <DataColumn
          id="actions"
          label=""
          width="20%"
          align="center"
        >
          {(row: any) => <GoalActionsCell goal={row} />}
        </DataColumn>
      </DataTable>
    </Column>
  );
}

function GoalNameCell({ goal }: { goal: any }) {
  return (
    <Text weight="bold" truncate title={goal.name}>
      {goal.name}
    </Text>
  );
}

function GoalActionsCell({ goal }: { goal: any }) {
  const { formatMessage, labels } = useMessages();
  
  return (
    <ReportEditButton id={goal.id} name={goal.name} type={goal.type}>
      {({ close }) => {
        return (
          <Dialog
            title={formatMessage(labels.goal)}
            variant="modal"
            style={{ minHeight: 300, minWidth: 400 }}
          >
            <GoalEditForm id={goal.id} websiteId={goal.websiteId} onClose={close} />
          </Dialog>
        );
      }}
    </ReportEditButton>
  );
}

function GoalTypeCell({ goal }: { goal: any }) {
  const { formatMessage, labels } = useMessages();
  const isPage = goal.parameters?.type === 'path';
  
  return (
    <Text color="muted">
      {formatMessage(isPage ? labels.viewedPage : labels.triggeredEvent)}
    </Text>
  );
}

function GoalValueCell({ goal }: { goal: any }) {
  const isPage = goal.parameters?.type === 'path';
  
  return (
    <Row alignItems="center" gap="2">
      <Icon>{isPage ? <File /> : <Lightning />}</Icon>
      <Text truncate title={goal.parameters.value}>
        {goal.parameters.value}
      </Text>
    </Row>
  );
}

interface ExtendedGoalData extends GoalData {}

function GoalConversionCell({ goal, startDate, endDate }: { goal: any; startDate: Date; endDate: Date }) {
  const { formatMessage, labels } = useMessages();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data, error, isLoading, isFetching } = useResultQuery<ExtendedGoalData>(goal.type, {
    websiteId: goal.websiteId,
    startDate,
    endDate,
    ...goal.parameters,
  });

  const goalData: ExtendedGoalData = data || { num: 0, total: 0 };
  const conversionRate = goalData.total ? Math.round((+goalData.num / +goalData.total) * 100) : 0;

  const { convertedUsers, allUsers, convertedCount, allCount } = getGoalUsers(goalData);

  const handleClick = () => {
    setIsModalOpen(true);
  };

  if (isLoading || isFetching) {
    return <Text color="muted">-</Text>;
  }

  if (error) {
    return <Text color="error">-</Text>;
  }

  return (
    <>
      <Button
        variant="zero"
        onPress={handleClick}
        style={{ padding: 0, width: '100%', justifyContent: 'flex-start' }}
      >
        <Row alignItems="center" gap="3" justifyContent="flex-start">
          <Row alignItems="center" gap="2">
            <Icon>
              <User />
            </Icon>
            <Text size="2" color="muted" title={`${goalData.num} / ${goalData.total}`}>
              {`${formatLongNumber(goalData.num)} / ${formatLongNumber(goalData.total)}`}
            </Text>
          </Row>
          <Text weight="bold" size="3">
            {conversionRate}%
          </Text>
        </Row>
      </Button>
      <GoalUsersModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        convertedUsers={convertedUsers}
        allUsers={allUsers}
        convertedCount={convertedCount}
        allCount={allCount}
        goalName={goal.name}
        websiteId={goal.websiteId}
      />
    </>
  );
}

