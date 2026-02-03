import { config, useSpring } from "@react-spring/web";
import {
  Column,
  Grid,
  Row,
  Text,
  Tooltip,
  TooltipTrigger,
} from "@umami/react-zen";
import type { ReactNode } from "react";
import { FixedSizeList } from "react-window";
import { AnimatedDiv } from "@/components/common/AnimatedDiv";
import { Empty } from "@/components/common/Empty";
import { useMessages, useMobile } from "@/components/hooks";
import { formatLongCurrency, formatLongNumber } from "@/lib/format";

const ITEM_SIZE = 30;

interface ListData {
  label: string;
  zhName?: string;
  count: number;
  percent: number;
}

export interface ListTableProps {
  data?: ListData[];
  title?: string;
  metric?: string;
  className?: string;
  renderLabel?: (data: ListData, index: number) => ReactNode;
  renderChange?: (data: ListData, index: number) => ReactNode;
  animate?: boolean;
  virtualize?: boolean;
  showPercentage?: boolean;
  itemCount?: number;
  currency?: string;
  showZhName?: boolean;
  zhNameLabel?: string;
}

export function ListTable({
  data = [],
  title,
  metric,
  renderLabel,
  renderChange,
  animate = true,
  virtualize = false,
  showPercentage = true,
  itemCount = 10,
  currency,
  showZhName = false,
  zhNameLabel = "中文名称",
}: ListTableProps) {
  const { formatMessage, labels } = useMessages();
  const { isPhone } = useMobile();

  const getRow = (row: ListData, index: number) => {
    const { label, zhName, count, percent } = row;

    return (
      <AnimatedRow
        key={`${label}${index}`}
        label={
          renderLabel
            ? renderLabel(row, index)
            : (label ?? formatMessage(labels.unknown))
        }
        zhName={zhName}
        value={count}
        percent={percent}
        animate={animate && !virtualize}
        showPercentage={showPercentage}
        change={renderChange ? renderChange(row, index) : null}
        currency={currency}
        isPhone={isPhone}
        showZhName={showZhName}
      />
    );
  };

  const ListTableRow = ({ index, style }) => {
    return <div style={style}>{getRow(data[index], index)}</div>;
  };

  return (
    <Column gap>
      <Grid
        alignItems="center"
        justifyContent="space-between"
        paddingLeft="2"
        columns={showZhName ? "1fr 1fr 100px" : "1fr 100px"}
      >
        <Text weight="bold">{title}</Text>
        {showZhName && <Text weight="bold">{zhNameLabel}</Text>}
        <Text weight="bold" align="center">
          {metric}
        </Text>
      </Grid>
      <Column gap="1">
        {data?.length === 0 && <Empty />}
        {virtualize && data.length > 0 ? (
          <FixedSizeList
            width="100%"
            height={itemCount * ITEM_SIZE}
            itemCount={data.length}
            itemSize={ITEM_SIZE}
          >
            {ListTableRow}
          </FixedSizeList>
        ) : (
          data.map(getRow)
        )}
      </Column>
    </Column>
  );
}

const AnimatedRow = ({
  label,
  zhName,
  value = 0,
  percent,
  change,
  animate,
  showPercentage = true,
  currency,
  isPhone,
  showZhName = false,
}) => {
  const props = useSpring({
    width: percent,
    y: !Number.isNaN(value) ? value : 0,
    from: { width: 0, y: 0 },
    config: animate ? config.default : { duration: 0 },
  });

  return (
    <Grid
      columns={showZhName ? "1fr 1fr 50px 50px" : "1fr 50px 50px"}
      paddingLeft="2"
      alignItems="center"
      hoverBackgroundColor="2"
      borderRadius
      gap
    >
      <Row alignItems="center">
        <TooltipTrigger delay={0}>
          <Text
            truncate={true}
            style={{ maxWidth: isPhone ? "200px" : "400px" }}
          >
            {label}
          </Text>
          <Tooltip placement="top left">{label}</Tooltip>
        </TooltipTrigger>
      </Row>
      {showZhName && (
        <Row alignItems="center">
          <TooltipTrigger delay={0}>
            <Text truncate={true} style={{ maxWidth: isPhone ? "200px" : "300px" }}>
              {zhName || "-"}
            </Text>
            <Tooltip placement="top left">{zhName || "-"}</Tooltip>
          </TooltipTrigger>
        </Row>
      )}
      <Row alignItems="center" height="30px" justifyContent="flex-end">
        {change}
        <Text weight="bold">
          <AnimatedDiv title={props?.y as any}>
            {currency
              ? props.y?.to((n) => formatLongCurrency(n, currency))
              : props.y?.to(formatLongNumber)}
          </AnimatedDiv>
        </Text>
      </Row>
      {showPercentage && (
        <Row
          alignItems="center"
          justifyContent="flex-start"
          position="relative"
          border="left"
          borderColor="8"
          color="muted"
          paddingLeft="3"
        >
          <AnimatedDiv>
            {props.width.to((n) => `${n?.toFixed?.(0)}%`)}
          </AnimatedDiv>
        </Row>
      )}
    </Grid>
  );
};
