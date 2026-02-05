import { useState } from "react";
import type { Key } from "@react-types/shared";
import {
  Column,
  DataColumn,
  DataTable,
  Dialog,
  Modal,
  Row,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
} from "@umami/react-zen";
import { Link } from "react-router-dom";
import { Avatar } from "@/components/common/Avatar";
import { DateDistance } from "@/components/common/DateDistance";
import { TypeIcon } from "@/components/common/TypeIcon";
import { useFormat, useMessages, useNavigation } from "@/components/hooks";
import { SessionModal } from "@/app/(main)/websites/[websiteId]/sessions/SessionModal";

interface User {
  id: string;
  visits?: number;
  views?: number;
  country?: string;
  city?: string;
  browser?: string;
  os?: string;
  device?: string;
  lastAt?: string;
  createdAt?: string;
}

interface GoalUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
  convertedUsers: User[];
  allUsers: User[];
  convertedCount?: number;
  allCount?: number;
  goalName: string;
  websiteId: string;
}

export function GoalUsersModal({
  isOpen,
  onClose,
  convertedUsers,
  allUsers,
  convertedCount,
  allCount,
  goalName,
  websiteId,
}: GoalUsersModalProps) {
  const { formatMessage, labels } = useMessages();
  const { formatValue } = useFormat();
  const { updateParams } = useNavigation();
  const [selectedTab, setSelectedTab] = useState<Key>("converted");
  const handleTabChange = (key: Key) => {
    setSelectedTab(key);
  };
  const convertedLabel = formatMessage({
    id: "label.converted-users",
    defaultMessage: "已转化用户",
  });
  const allLabel = formatMessage({
    id: "label.all-users",
    defaultMessage: "全部用户",
  });
  const noDataLabel = formatMessage({
    id: "message.no-data",
    defaultMessage: "暂无数据",
  });
  const convertedTotal =
    typeof convertedCount === "number"
      ? convertedCount
      : convertedUsers?.length || 0;
  const allTotal =
    typeof allCount === "number" ? allCount : allUsers?.length || 0;

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      isDismissable
    >
      <Dialog
        variant="sheet"
        title={`${goalName} - ${formatMessage(labels.conversionRate)}`}
        style={{
          minWidth: 800,
          minHeight: 500,
          maxHeight: "80vh",
          padding: "32px",
          width: "70vw",
        }}
      >
        {() => (
          <Column gap="4" style={{ overflow: "auto", padding: "32px" }}>
            <Tabs selectedKey={selectedTab} onSelectionChange={handleTabChange}>
              <TabList>
                <Tab id="converted">
                  {convertedLabel} ({convertedTotal})
                </Tab>
                <Tab id="all">
                  {allLabel} ({allTotal})
                </Tab>
              </TabList>
              <TabPanel id="converted">
                <Column minHeight="300px">
                  {convertedUsers && convertedUsers.length > 0 ? (
                    <DataTable
                      data={convertedUsers}
                      style={{ tableLayout: "fixed" }}
                    >
                      <DataColumn
                        id="id"
                        label={formatMessage(labels.session)}
                        width="100px"
                      >
                        {(row: any) => {
                          const sessionId = row.sessionId || row.id;
                          const avatar = (
                            <Row alignItems="center" gap="2">
                              <Avatar seed={sessionId} size={32} />
                            </Row>
                          );
                          return sessionId ? (
                            <Link
                              to={updateParams({ session: sessionId })}
                              style={{ display: "inline-flex" }}
                            >
                              {avatar}
                            </Link>
                          ) : (
                            avatar
                          );
                        }}
                      </DataColumn>
                      <DataColumn
                        id="tenantName"
                        label="租户名称"
                        width="120px"
                      >
                        {(row: any) => row.tenantName || "_"}
                      </DataColumn>
                      <DataColumn id="userName" label="用户名" width="120px">
                        {(row: any) => row.userName || "_"}
                      </DataColumn>
                      <DataColumn
                        id="visits"
                        label={formatMessage(labels.visits)}
                        width="100px"
                        align="end"
                      >
                        {(row: any) => row?.visits?.toLocaleString() || "0"}
                      </DataColumn>
                      <DataColumn
                        id="views"
                        label={formatMessage(labels.views)}
                        width="100px"
                        align="end"
                      >
                        {(row: any) => row?.views?.toLocaleString() || "0"}
                      </DataColumn>
                      <DataColumn
                        id="country"
                        label={formatMessage(labels.country)}
                      >
                        {(row: any) => (
                          <TypeIcon type="country" value={row.country}>
                            {formatValue(row.country, "country") || "-"}
                          </TypeIcon>
                        )}
                      </DataColumn>
                      <DataColumn id="city" label={formatMessage(labels.city)}>
                        {(row: any) => row?.city || "-"}
                      </DataColumn>
                      {/* <DataColumn
                        id="browser"
                        label={formatMessage(labels.browser)}
                      >
                        {(row: any) => (
                          <TypeIcon type="browser" value={row.browser}>
                            {formatValue(row.browser, "browser") || "-"}
                          </TypeIcon>
                        )}
                      </DataColumn> */}
                      {/* <DataColumn id="os" label={formatMessage(labels.os)}>
                        {(row: any) => (
                          <TypeIcon type="os" value={row.os}>
                            {formatValue(row.os, "os") || "-"}
                          </TypeIcon>
                        )}
                      </DataColumn>
                      <DataColumn
                        id="device"
                        label={formatMessage(labels.device)}
                      >
                        {(row: any) => (
                          <TypeIcon type="device" value={row.device}>
                            {formatValue(row.device, "device") || "-"}
                          </TypeIcon>
                        )}
                      </DataColumn> */}
                      <DataColumn
                        id="lastAt"
                        label={formatMessage(labels.lastSeen)}
                      >
                        {(row: any) =>
                          row?.lastAt ? (
                            <DateDistance date={new Date(row.lastAt)} />
                          ) : row?.createdAt ? (
                            <DateDistance date={new Date(row.createdAt)} />
                          ) : (
                            "-"
                          )
                        }
                      </DataColumn>
                    </DataTable>
                  ) : (
                    <Text
                      color="muted"
                      style={{ textAlign: "center", padding: "40px" }}
                    >
                      {noDataLabel}
                    </Text>
                  )}
                </Column>
              </TabPanel>
              <TabPanel id="all">
                <Column minHeight="300px">
                  {allUsers && allUsers.length > 0 ? (
                    <DataTable data={allUsers} style={{ tableLayout: "fixed" }}>
                      <DataColumn
                        id="id"
                        label={formatMessage(labels.session)}
                        width="100px"
                      >
                        {(row: any) => {
                          const sessionId = row.sessionId || row.id;
                          const avatar = (
                            <Row alignItems="center" gap="2">
                              <Avatar seed={sessionId} size={32} />
                            </Row>
                          );
                          return sessionId ? (
                            <Link
                              to={updateParams({ session: sessionId })}
                              style={{ display: "inline-flex" }}
                            >
                              {avatar}
                            </Link>
                          ) : (
                            avatar
                          );
                        }}
                      </DataColumn>
                      <DataColumn
                        id="tenantName"
                        label="租户名称"
                        width="120px"
                      >
                        {(row: any) => row.tenantName || "_"}
                      </DataColumn>
                      <DataColumn id="userName" label="用户名" width="120px">
                        {(row: any) => row.userName || "_"}
                      </DataColumn>
                      <DataColumn
                        id="visits"
                        label={formatMessage(labels.visits)}
                        width="100px"
                        align="end"
                      >
                        {(row: any) => row?.visits?.toLocaleString() || "0"}
                      </DataColumn>
                      <DataColumn
                        id="views"
                        label={formatMessage(labels.views)}
                        width="100px"
                        align="end"
                      >
                        {(row: any) => row?.views?.toLocaleString() || "0"}
                      </DataColumn>
                      <DataColumn
                        id="country"
                        label={formatMessage(labels.country)}
                      >
                        {(row: any) => (
                          <TypeIcon type="country" value={row.country}>
                            {formatValue(row.country, "country") || "-"}
                          </TypeIcon>
                        )}
                      </DataColumn>
                      <DataColumn id="city" label={formatMessage(labels.city)}>
                        {(row: any) => row?.city || "-"}
                      </DataColumn>
                      {/* <DataColumn
                        id="browser"
                        label={formatMessage(labels.browser)}
                      >
                        {(row: any) => (
                          <TypeIcon type="browser" value={row.browser}>
                            {formatValue(row.browser, "browser") || "-"}
                          </TypeIcon>
                        )}
                      </DataColumn> */}
                      {/* <DataColumn id="os" label={formatMessage(labels.os)}>
                        {(row: any) => (
                          <TypeIcon type="os" value={row.os}>
                            {formatValue(row.os, "os") || "-"}
                          </TypeIcon>
                        )}
                      </DataColumn>
                      <DataColumn
                        id="device"
                        label={formatMessage(labels.device)}
                      >
                        {(row: any) => (
                          <TypeIcon type="device" value={row.device}>
                            {formatValue(row.device, "device") || "-"}
                          </TypeIcon>
                        )}
                      </DataColumn> */}
                      <DataColumn
                        id="lastAt"
                        label={formatMessage(labels.lastSeen)}
                      >
                        {(row: any) =>
                          row?.lastAt ? (
                            <DateDistance date={new Date(row.lastAt)} />
                          ) : row?.createdAt ? (
                            <DateDistance date={new Date(row.createdAt)} />
                          ) : (
                            "-"
                          )
                        }
                      </DataColumn>
                    </DataTable>
                  ) : (
                    <Text
                      color="muted"
                      style={{ textAlign: "center", padding: "40px" }}
                    >
                      {noDataLabel}
                    </Text>
                  )}
                </Column>
              </TabPanel>
            </Tabs>
          </Column>
        )}
      </Dialog>
      <SessionModal websiteId={websiteId} />
    </Modal>
  );
}
