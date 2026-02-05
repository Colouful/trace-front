import {
  Column,
  Row,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
} from "@umami/react-zen";
import { Avatar } from "@/components/common/Avatar";
import { LoadingPanel } from "@/components/common/LoadingPanel";
import { useMessages, useWebsiteSessionQuery } from "@/components/hooks";
import { SessionActivity } from "./SessionActivity";
import { SessionData } from "./SessionData";
import { SessionInfo } from "./SessionInfo";
import { SessionStats } from "./SessionStats";

export function SessionProfile({
  websiteId,
  sessionId,
}: {
  websiteId: string;
  sessionId: string;
}) {
  const { data, isLoading, error } = useWebsiteSessionQuery(
    websiteId,
    sessionId,
  );
  const { formatMessage, labels } = useMessages();

  return (
    <LoadingPanel
      data={data}
      isLoading={isLoading}
      error={error}
      loadingIcon="spinner"
      loadingPlacement="absolute"
    >
      {data && (
        <Column gap="6">
          <Row justifyContent="center" alignItems="center" gap="6">
            <Avatar seed={data?.id} size={128} />
            <Column width="360px">
              <TextField label="会话ID" value={data?.id} allowCopy />
            </Column>
          </Row>
          <SessionStats data={data} />
          <SessionInfo
            data={data}
            websiteId={websiteId}
            sessionId={sessionId}
          />

          <Tabs>
            <TabList>
              <Tab id="activity">{formatMessage(labels.activity)}</Tab>
              <Tab id="properties">{formatMessage(labels.properties)}</Tab>
            </TabList>
            <TabPanel id="activity">
              <SessionActivity
                websiteId={websiteId}
                sessionId={sessionId}
                startDate={data?.firstAt}
                endDate={data?.lastAt}
              />
            </TabPanel>
            <TabPanel id="properties">
              <SessionData sessionId={sessionId} websiteId={websiteId} />
            </TabPanel>
          </Tabs>
        </Column>
      )}
    </LoadingPanel>
  );
}
