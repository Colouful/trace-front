import { Column, Grid, Icon, Label, Row } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { DateDistance } from '@/components/common/DateDistance';
import { TypeIcon } from '@/components/common/TypeIcon';
import { useFormat, useLocale, useMessages, useRegionNames, useSessionDataQuery } from '@/components/hooks';
import { Calendar, KeyRound, Landmark, MapPin, User, Building } from '@/components/icons';
import { useMemo } from 'react';

export function SessionInfo({ data, websiteId, sessionId }: { data: any; websiteId: string; sessionId: string }) {
  const { locale } = useLocale();
  const { formatMessage, labels } = useMessages();
  const { formatValue } = useFormat();
  const { getRegionName } = useRegionNames(locale);
  
  // ✅ 获取 session_data 中的业务用户信息
  const { data: sessionData } = useSessionDataQuery(websiteId, sessionId);
  
  // 从 sessionData 中提取业务用户信息
  const businessUserInfo = useMemo(() => {
    if (!sessionData || !Array.isArray(sessionData)) return null;
    
    const info: Record<string, string> = {};
    sessionData.forEach(({ dataKey, stringValue }) => {
      // ✅ 只提取 tenantName 和 userName
      if (dataKey === 'tenantName' || dataKey === 'userName') {
        info[dataKey] = stringValue;
      }
    });
    
    return Object.keys(info).length > 0 ? info : null;
  }, [sessionData]);

  return (
    <Grid columns="repeat(auto-fit, minmax(200px, 1fr)" gap>
      {/* ✅ 显示业务用户信息（仅 tenantName 和 userName） */}
      {businessUserInfo?.tenantName && (
        <Info label="租户名称" icon={<Building />}>
          {businessUserInfo.tenantName}
        </Info>
      )}
      
      {businessUserInfo?.userName && (
        <Info label="用户名" icon={<User />}>
          {businessUserInfo.userName}
        </Info>
      )}

      <Info label={formatMessage(labels.lastSeen)} icon={<Calendar />}>
        <DateDistance date={new Date(data.lastAt)} />
      </Info>

      <Info label={formatMessage(labels.firstSeen)} icon={<Calendar />}>
        <DateDistance date={new Date(data.firstAt)} />
      </Info>

      <Info
        label={formatMessage(labels.country)}
        icon={<TypeIcon type="country" value={data?.country} />}
      >
        {formatValue(data?.country, 'country')}
      </Info>

      <Info label={formatMessage(labels.region)} icon={<MapPin />}>
        {getRegionName(data?.region)}
      </Info>

      <Info label={formatMessage(labels.city)} icon={<Landmark />}>
        {data?.city}
      </Info>

      <Info
        label={formatMessage(labels.browser)}
        icon={<TypeIcon type="browser" value={data?.browser} />}
      >
        {formatValue(data?.browser, 'browser')}
      </Info>

      <Info
        label={formatMessage(labels.os)}
        icon={<TypeIcon type="os" value={data?.os?.toLowerCase()?.replaceAll(/\W/g, '-')} />}
      >
        {formatValue(data?.os, 'os')}
      </Info>

      <Info
        label={formatMessage(labels.device)}
        icon={<TypeIcon type="device" value={data?.device} />}
      >
        {formatValue(data?.device, 'device')}
      </Info>
    </Grid>
  );
}

const Info = ({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
}) => {
  return (
    <Column>
      <Label>{label}</Label>
      <Row alignItems="center" gap>
        {icon && <Icon>{icon}</Icon>}
        {children || '—'}
      </Row>
    </Column>
  );
};
