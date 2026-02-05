import { DataColumn, DataTable, type DataTableProps } from "@umami/react-zen";
import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Avatar } from "@/components/common/Avatar";
import { DateDistance } from "@/components/common/DateDistance";
import { TypeIcon } from "@/components/common/TypeIcon";
import { ArrowDown, ArrowUp } from "@/components/icons";
import { useFormat, useMessages, useNavigation } from "@/components/hooks";

export function SessionsTable(props: DataTableProps) {
  const { formatMessage, labels } = useMessages();
  const { formatValue } = useFormat();
  const { updateParams } = useNavigation();

  const { data = [], ...tableProps } = props;
  const [sortKey, setSortKey] = useState<"visits" | "views" | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null,
  );

  const sortedData = useMemo(() => {
    if (!sortKey || !sortDirection || data.length === 0) {
      return data;
    }

    const factor = sortDirection === "asc" ? 1 : -1;
    const next = [...data];
    next.sort((a, b) => {
      const aValue = Number(a?.[sortKey] ?? 0);
      const bValue = Number(b?.[sortKey] ?? 0);
      return (aValue - bValue) * factor;
    });

    return next;
  }, [data, sortDirection, sortKey]);

  const toggleSort = useCallback((key: "visits" | "views") => {
    setSortKey((prevKey) => {
      if (prevKey !== key) {
        setSortDirection("asc");
        return key;
      }
      setSortDirection((prevDirection) => {
        if (prevDirection === "asc") return "desc";
        if (prevDirection === "desc") return null;
        return "asc";
      });
      return key;
    });
  }, []);

  const getSortState = useCallback(
    (key: "visits" | "views") => {
      if (sortKey !== key || !sortDirection) {
        return { title: "排序", upOpacity: 0.6, downOpacity: 0.6 };
      }
      if (sortDirection === "asc") {
        return { title: "升序", upOpacity: 1, downOpacity: 0.35 };
      }
      return { title: "降序", upOpacity: 0.35, downOpacity: 1 };
    },
    [sortDirection, sortKey],
  );

  const renderSortLabel = (key: "visits" | "views", labelText: string) => {
    const { title, upOpacity, downOpacity } = getSortState(key);
    return (
      <button
        type="button"
        onClick={() => toggleSort(key)}
        title={title}
        aria-label={`${labelText}${title}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          padding: 0,
          border: "none",
          background: "none",
          cursor: "pointer",
          color: "inherit",
          font: "inherit",
          whiteSpace: "nowrap",
        }}
      >
        <span>{labelText}</span>
        <span
          aria-hidden="true"
          style={{
            display: "inline-flex",
            flexDirection: "column",
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          <ArrowUp size={12} style={{ opacity: upOpacity }} />
          <ArrowDown
            size={12}
            style={{ marginTop: "-4px", opacity: downOpacity }}
          />
        </span>
      </button>
    );
  };

  return (
    <DataTable {...{ ...tableProps, data: sortedData }}>
      <DataColumn id="id" label={formatMessage(labels.session)} width="100px">
        {(row: any) => (
          <Link to={updateParams({ session: row.id })}>
            <Avatar seed={row.id} size={32} />
          </Link>
        )}
      </DataColumn>
      {/* ✅ 添加租户名和用户名列 */}
      <DataColumn id="tenantName" label="租户名称" width="120px">
        {(row: any) => row.tenantName || "_"}
      </DataColumn>
      <DataColumn id="userName" label="用户名" width="120px">
        {(row: any) => row.userName || "_"}
      </DataColumn>
      <DataColumn
        id="visits"
        label={renderSortLabel("visits", formatMessage(labels.visits))}
        width="110px"
      />
      <DataColumn
        id="views"
        label={renderSortLabel("views", formatMessage(labels.views))}
        width="110px"
      />
      <DataColumn id="country" label={formatMessage(labels.country)}>
        {(row: any) => (
          <TypeIcon type="country" value={row.country}>
            {formatValue(row.country, "country")}
          </TypeIcon>
        )}
      </DataColumn>
      <DataColumn id="city" label={formatMessage(labels.city)} />
      {/* <DataColumn id="browser" label={formatMessage(labels.browser)}>
        {(row: any) => (
          <TypeIcon type="browser" value={row.browser}>
            {formatValue(row.browser, "browser")}
          </TypeIcon>
        )}
      </DataColumn> */}
      {/* <DataColumn id="os" label={formatMessage(labels.os)}>
        {(row: any) => (
          <TypeIcon type="os" value={row.os}>
            {formatValue(row.os, "os")}
          </TypeIcon>
        )}
      </DataColumn> */}
      {/* <DataColumn id="device" label={formatMessage(labels.device)}>
        {(row: any) => (
          <TypeIcon type="device" value={row.device}>
            {formatValue(row.device, "device")}
          </TypeIcon>
        )}
      </DataColumn> */}
      <DataColumn id="lastAt" label={formatMessage(labels.lastSeen)}>
        {(row: any) => <DateDistance date={new Date(row.createdAt)} />}
      </DataColumn>
    </DataTable>
  );
}
