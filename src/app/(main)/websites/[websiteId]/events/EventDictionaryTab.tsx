import {
  AlertDialog,
  Button,
  Column,
  DataColumn,
  DataTable,
  Dialog,
  DialogTrigger,
  Form,
  FormButtons,
  FormField,
  FormSubmitButton,
  Grid,
  Icon,
  ListItem,
  Loading,
  Modal,
  Row,
  SearchField,
  Select,
  Text,
  TextField,
  Tooltip,
  TooltipTrigger,
  useToast,
} from "@umami/react-zen";
import { useEffect, useMemo, useRef, useState } from "react";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingPanel } from "@/components/common/LoadingPanel";
import { Pager } from "@/components/common/Pager";
import {
  type TrackingEventRow,
  useApi,
  useLoginQuery,
  useMessages,
  useModified,
  useTrackingEventQuery,
  useTrackingEventsQuery,
  useUpdateQuery,
} from "@/components/hooks";
import { Plus } from "@/components/icons";
import { formatDate } from "@/lib/date";

const DEFAULT_PAGE_SIZE = 10;
const EVENT_TYPE_OPTIONS = ["all", "click", "input", "event"];
const PRIORITY_OPTIONS = ["P0", "P1", "P2"];
const STATUS_OPTIONS = ["all", "draft", "active", "deprecated", "archived"];
const EVENT_TYPE_LABELS: Record<string, string> = {
  all: "全部",
  click: "点击",
  input: "输入",
  view: "浏览",
  event: "事件",
};
const PRIORITY_LABELS: Record<string, string> = {
  P0: "P0",
  P1: "P1",
  P2: "P2",
};
const STATUS_LABELS: Record<string, string> = {
  all: "全部",
  draft: "草稿（未上线）",
  active: "生效",
  deprecated: "废弃（历史可查）",
  archived: "归档（逻辑删除）",
};
const EVENT_TYPE_PREFIXES: Record<string, string> = {
  click: "acb_",
  input: "aci_",
  event: "ace_",
};
const KNOWN_EVENT_PREFIXES = Object.values(EVENT_TYPE_PREFIXES);

const getRowValue = (row: Partial<TrackingEventRow> | undefined, keys: string[]) => {
  if (!row) return "";
  for (const key of keys) {
    const value = (row as Record<string, unknown>)[key];
    if (value !== null && value !== undefined && value !== "") {
      return value;
    }
  }
  return "";
};

const buildFormValues = (
  row?: TrackingEventRow,
  ownerOverride?: string,
): Record<string, any> => {
  const isNew = !row;

  return {
    event_key: String(getRowValue(row, ["event_key", "eventKey"]) || ""),
    zh_name: String(getRowValue(row, ["zh_name", "zhName"]) || ""),
    en_name: String(getRowValue(row, ["en_name", "enName"]) || ""),
    description: String(getRowValue(row, ["description"]) || ""),
    page_code: String(getRowValue(row, ["page_code", "pageCode"]) || ""),
    module_code: String(getRowValue(row, ["module_code", "moduleCode"]) || ""),
    event_type: String(getRowValue(row, ["event_type", "eventType"]) || "click"),
    priority: String(getRowValue(row, ["priority"]) || "P1"),
    owner: ownerOverride ?? String(getRowValue(row, ["owner"]) || ""),
    version: String(getRowValue(row, ["version"]) || "v1"),
    status: String(getRowValue(row, ["status"]) || (isNew ? "active" : "draft")),
  };
};

const getRowId = (row: TrackingEventRow) =>
  getRowValue(row, ["id", "event_id", "eventId"]) as string | number;
const getRowStatus = (row: TrackingEventRow) =>
  String(getRowValue(row, ["status"]) || "");

function EventDictionaryActionMenu({
  row,
  onView,
  onEdit,
  onEnable,
  onDisable,
  onDelete,
}: {
  row: TrackingEventRow;
  onView: (id: string | number) => void;
  onEdit: (id: string | number) => void;
  onEnable: (id: string | number) => void;
  onDisable: (id: string | number) => void;
  onDelete: (row: TrackingEventRow) => void;
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const rowId = getRowId(row);
  const status = getRowStatus(row);
  const isActive = status === "active";
  const isArchived = status === "archived";
  const showEnable = !isArchived && !isActive;
  const showDisable = !isArchived && isActive;

  const handleAction = (action: () => void) => {
    setOpen(false);
    action();
  };

  const handleOpen = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };

  const handleClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
    }
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
    }, 150);
  };

  return (
    <div
      style={{ position: "relative", display: "inline-flex" }}
      onMouseEnter={() => rowId && handleOpen()}
      onMouseLeave={handleClose}
    >
      <Button
        size="sm"
        variant="quiet"
        isDisabled={!rowId}
        style={{ minWidth: 32 }}
      >
        ...
      </Button>
      {open && (
        <Column
          gap="1"
          className="event-dictionary-action-menu"
          onMouseEnter={handleOpen}
          onMouseLeave={handleClose}
          style={{
            position: "absolute",
            top: "calc(100% - 10px)",
            right: 0,
            marginTop: 0,
            background: "var(--base-color-2)",
            border: "1px solid var(--base-color-6)",
            borderRadius: 8,
            padding: 6,
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.18)",
            zIndex: 6,
            minWidth: 120,
          }}
        >
          <Button
            size="sm"
            variant="quiet"
            onPress={() => rowId && handleAction(() => onView(rowId))}
            isDisabled={!rowId}
          >
            查看
          </Button>
          <Button
            size="sm"
            variant="quiet"
            onPress={() => rowId && handleAction(() => onEdit(rowId))}
            isDisabled={!rowId || isArchived}
          >
            编辑
          </Button>
          {showEnable && (
            <Button
              size="sm"
              variant="quiet"
              onPress={() => rowId && handleAction(() => onEnable(rowId))}
              isDisabled={!rowId}
            >
              启用
            </Button>
          )}
          {showDisable && (
            <Button
              size="sm"
              variant="quiet"
              onPress={() => rowId && handleAction(() => onDisable(rowId))}
              isDisabled={!rowId}
            >
              停用
            </Button>
          )}
          <Button
            size="sm"
            variant="quiet"
            onPress={() => rowId && handleAction(() => onDelete(row))}
            isDisabled={!rowId || isArchived}
          >
            删除
          </Button>
        </Column>
      )}
    </div>
  );
}

function EventDictionaryForm({
  defaultValues,
  onSubmit,
  onClose,
  isPending,
  errorMessage,
  eventKeyReadOnly,
  enableEventKeyPrefix,
}: {
  defaultValues: Record<string, any>;
  onSubmit: (formData: Record<string, any>) => void;
  onClose: () => void;
  isPending?: boolean;
  errorMessage?: string;
  eventKeyReadOnly?: boolean;
  enableEventKeyPrefix?: boolean;
}) {
  const { formatMessage, labels } = useMessages();

  return (
    <Form onSubmit={onSubmit} error={errorMessage} defaultValues={defaultValues}>
      {({ watch, setValue }) => {
        const eventType = watch("event_type");
        const eventKey = watch("event_key") || "";

        useEffect(() => {
          if (!enableEventKeyPrefix) return;
          const prefix = EVENT_TYPE_PREFIXES[eventType];
          if (!prefix) return;

          const hasKnownPrefix = KNOWN_EVENT_PREFIXES.some((p) => eventKey.startsWith(p));
          if (!eventKey || hasKnownPrefix) {
            const stripped = KNOWN_EVENT_PREFIXES.reduce((value, p) => {
              return value.startsWith(p) ? value.slice(p.length) : value;
            }, eventKey);
            const nextKey = `${prefix}${stripped}`;
            if (nextKey !== eventKey) {
              setValue("event_key", nextKey, { shouldDirty: true });
            }
          }
        }, [enableEventKeyPrefix, eventKey, eventType, setValue]);

        return (
          <>
            <Grid columns="1fr 1fr" gap="4">
              <FormField
                name="event_type"
                label="事件类型"
                rules={{ required: formatMessage(labels.required) }}
              >
                {({ field }) => (
                  <Select value={field.value} onChange={field.onChange} placeholder="">
                    {EVENT_TYPE_OPTIONS
                      .filter((option) => option !== "all")
                      .map((option) => (
                        <ListItem key={option} id={option}>
                          {EVENT_TYPE_LABELS[option] ?? option}
                        </ListItem>
                      ))}
                  </Select>
                )}
              </FormField>
              <FormField name="priority" label="优先级">
                {({ field }) => (
                  <Select value={field.value} onChange={field.onChange} placeholder="">
                    {PRIORITY_OPTIONS.map((option) => (
                      <ListItem key={option} id={option}>
                        {PRIORITY_LABELS[option] ?? option}
                      </ListItem>
                    ))}
                  </Select>
                )}
              </FormField>
              <FormField
                name="event_key"
                label="埋点Key"
                rules={{ required: formatMessage(labels.required) }}
              >
                <TextField autoFocus={!eventKeyReadOnly} isReadOnly={eventKeyReadOnly} />
              </FormField>
              <FormField
                name="zh_name"
                label="中文名称"
                rules={{ required: formatMessage(labels.required) }}
              >
                <TextField />
              </FormField>
              <FormField name="en_name" label="英文名称">
                <TextField />
              </FormField>
              <FormField name="page_code" label="页面标识">
                <TextField />
              </FormField>
              <FormField name="module_code" label="模块标识">
                <TextField />
              </FormField>
              <FormField name="owner" label="创建人">
                <TextField isReadOnly />
              </FormField>
              <FormField name="version" label="版本">
                <TextField />
              </FormField>
              <FormField name="status" label="状态">
                {({ field }) => (
                  <Select value={field.value} onChange={field.onChange} placeholder="">
                    {STATUS_OPTIONS
                      .filter((option) => option !== "all")
                      .map((option) => (
                        <ListItem key={option} id={option}>
                          {STATUS_LABELS[option] ?? option}
                        </ListItem>
                      ))}
                  </Select>
                )}
              </FormField>
            </Grid>
            <FormField name="description" label="事件描述">
              <TextField asTextArea resize="vertical" />
            </FormField>
            <FormButtons>
              <Button onPress={onClose} isDisabled={isPending}>
                {formatMessage(labels.cancel)}
              </Button>
              <FormSubmitButton variant="primary" isDisabled={isPending}>
                {formatMessage(labels.save)}
              </FormSubmitButton>
            </FormButtons>
          </>
        );
      }}
    </Form>
  );
}

function EventDictionaryAddButton({ websiteId }: { websiteId: string }) {
  const { formatMessage, messages, getErrorMessage } = useMessages();
  const { user } = useLoginQuery();
  const { mutateAsync, error, isPending, touch, toast } = useUpdateQuery(
    "/tracking/events",
    { website_id: websiteId },
  );

  const handleSubmit = async (formData: Record<string, any>, onClose: () => void) => {
    await mutateAsync(formData, {
      onSuccess: async () => {
        toast(formatMessage(messages.saved));
        touch("tracking:events");
        onClose();
      },
    });
  };

  const defaultValues = useMemo(
    () => buildFormValues(undefined, user?.username),
    [user?.username],
  );

  return (
    <DialogTrigger>
      <Button variant="primary">
        <Icon>
          <Plus />
        </Icon>
        <Text>添加字典</Text>
      </Button>
      <Modal>
        <Dialog title="添加字典" style={{ minWidth: 760 }}>
          {({ close }) => (
            <EventDictionaryForm
              defaultValues={defaultValues}
              onSubmit={(formData: Record<string, any>) => handleSubmit(formData, close)}
              onClose={close}
              isPending={isPending}
              errorMessage={getErrorMessage(error)}
              enableEventKeyPrefix
            />
          )}
        </Dialog>
      </Modal>
    </DialogTrigger>
  );
}

export function EventDictionaryTab({ websiteId }: { websiteId: string }) {
  const { formatMessage, labels, messages, getErrorMessage } = useMessages();
  const { user } = useLoginQuery();
  const { toast } = useToast();
  const { touch } = useModified();
  const { post, put, del, useMutation } = useApi();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [eventTypeFilter, setEventTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewId, setViewId] = useState<string | number | null>(null);
  const [editId, setEditId] = useState<string | number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TrackingEventRow | null>(null);

  const keyword = search.trim();
  const queryParams = useMemo(
    () => ({
      website_id: websiteId,
      page,
      page_size: pageSize,
      keyword: keyword || undefined,
      event_type: eventTypeFilter === "all" ? undefined : eventTypeFilter,
      status: statusFilter === "all" ? undefined : statusFilter,
    }),
    [eventTypeFilter, keyword, page, pageSize, statusFilter, websiteId],
  );

  const { data, isLoading, isFetching, error } = useTrackingEventsQuery(
    queryParams,
    {
      enabled: !!websiteId,
    },
  );

  const viewQuery = useTrackingEventQuery(websiteId, viewId, {
    enabled: !!viewId,
  });
  const editQuery = useTrackingEventQuery(websiteId, editId, {
    enabled: !!editId,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string | number; payload: Record<string, any> }) =>
      put(`/tracking/events/${id}`, payload),
  });
  const enableMutation = useMutation({
    mutationFn: (id: string | number) =>
      post(`/tracking/events/${id}/enable`, { website_id: websiteId }),
  });
  const disableMutation = useMutation({
    mutationFn: (id: string | number) =>
      post(`/tracking/events/${id}/disable`, { website_id: websiteId }),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string | number) =>
      del(`/tracking/events/${id}`, { website_id: websiteId }),
  });

  const rows: TrackingEventRow[] = data?.data ?? [];
  const currentPageSize = data?.pageSize ?? pageSize;
  const showPager = !!data && data.count > 0;

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleEventTypeChange = (value: string) => {
    setEventTypeFilter(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handlePageSizeChange = (nextPageSize: number) => {
    setPageSize(nextPageSize);
    setPage(1);
  };

  const handleUpdate = async (
    id: string | number,
    formData: Record<string, any>,
    onClose: () => void,
  ) => {
    const requestBody = { ...formData, id };
    await updateMutation.mutateAsync(
      { id, payload: requestBody },
      {
        onSuccess: async () => {
          toast(formatMessage(messages.saved));
          touch("tracking:events");
          onClose();
          setEditId(null);
        },
      },
    );
  };

  const handleEnable = async (id: string | number) => {
    await enableMutation.mutateAsync(id, {
      onSuccess: async () => {
        toast("已启用（active）");
        touch("tracking:events");
      },
    });
  };

  const handleDisable = async (id: string | number) => {
    await disableMutation.mutateAsync(id, {
      onSuccess: async () => {
        toast("已停用（draft）");
        touch("tracking:events");
      },
    });
  };

  const handleDelete = async (id: string | number, onClose: () => void) => {
    await deleteMutation.mutateAsync(id, {
      onSuccess: async () => {
        toast("已归档（软删除）");
        touch("tracking:events");
        onClose();
        setDeleteTarget(null);
      },
    });
  };

  const formatMappedValue = (
    row: TrackingEventRow,
    keys: string[],
    map: Record<string, string>,
  ) => {
    const raw = getRowValue(row, keys);
    if (!raw) return "-";
    const key = String(raw);
    return map[key] ?? key;
  };

  const formatDateTimeValue = (row: TrackingEventRow, keys: string[]) => {
    const raw = getRowValue(row, keys);
    if (!raw) return "-";
    try {
      return formatDate(String(raw), "yyyy-MM-dd HH:mm:ss");
    } catch {
      return String(raw);
    }
  };

  const renderCell = (value: unknown) => {
    const text =
      value === null || value === undefined || value === "" ? "-" : String(value);
    return (
      <Text truncate title={text}>
        {text}
      </Text>
    );
  };

  const renderTooltipCell = (value: unknown) => {
    const text =
      value === null || value === undefined || value === "" ? "-" : String(value);
    if (text === "-") {
      return renderCell(text);
    }

    return (
      <TooltipTrigger delay={0}>
        <span
          title={text}
          style={{ display: "inline-block", maxWidth: "100%" }}
        >
          <Text truncate>{text}</Text>
        </span>
        <Tooltip>{text}</Tooltip>
      </TooltipTrigger>
    );
  };

  const viewDetail = viewQuery.data as TrackingEventRow | undefined;
  const editDefaults = useMemo(
    () => buildFormValues(editQuery.data as TrackingEventRow, user?.username),
    [editQuery.data, user?.username],
  );
  const deleteTargetId = deleteTarget
    ? (getRowValue(deleteTarget, ["id", "event_id", "eventId"]) as string | number)
    : null;
  const viewItems = viewDetail
    ? [
        {
          label: "埋点Key",
          value: getRowValue(viewDetail, ["event_key", "eventKey"]),
        },
        {
          label: "中文名称",
          value: getRowValue(viewDetail, ["zh_name", "zhName"]),
        },
        {
          label: "英文名称",
          value: getRowValue(viewDetail, ["en_name", "enName"]),
        },
        {
          label: "事件描述",
          value: getRowValue(viewDetail, ["description"]),
        },
        {
          label: "页面标识",
          value: getRowValue(viewDetail, ["page_code", "pageCode"]),
        },
        {
          label: "模块标识",
          value: getRowValue(viewDetail, ["module_code", "moduleCode"]),
        },
        {
          label: "事件类型",
          value: formatMappedValue(
            viewDetail,
            ["event_type", "eventType"],
            EVENT_TYPE_LABELS,
          ),
        },
        {
          label: "优先级",
          value: getRowValue(viewDetail, ["priority"]),
        },
        {
          label: "创建人",
          value: getRowValue(viewDetail, ["owner"]),
        },
        {
          label: "版本",
          value: getRowValue(viewDetail, ["version"]),
        },
        {
          label: "状态",
          value: formatMappedValue(viewDetail, ["status"], STATUS_LABELS),
        },
        {
          label: "创建时间",
          value: formatDateTimeValue(viewDetail, ["createdAt", "created_at"]),
        },
        {
          label: "更新时间",
          value: formatDateTimeValue(viewDetail, ["updatedAt", "updated_at"]),
        },
      ]
    : [];

  return (
    <Column gap="4" minHeight="300px">
      <Row
        alignItems="center"
        gap
        style={{ display: "flex", flexWrap: "nowrap", gap: "12px" }}
      >
        <SearchField
          value={search}
          onSearch={handleSearch}
          delay={600}
          placeholder={formatMessage(labels.search)}
          style={{ width: 220 }}
        />
        <Select
          value={eventTypeFilter}
          onChange={handleEventTypeChange}
          placeholder="事件类型"
          style={{ width: 110 }}
        >
          {EVENT_TYPE_OPTIONS.map((option) => (
            <ListItem key={option} id={option}>
              {EVENT_TYPE_LABELS[option] ?? option}
            </ListItem>
          ))}
        </Select>
        <Select
          value={statusFilter}
          onChange={handleStatusChange}
          placeholder="状态"
          style={{ width: 110 }}
        >
          {STATUS_OPTIONS.map((option) => (
            <ListItem key={option} id={option}>
              {STATUS_LABELS[option] ?? option}
            </ListItem>
          ))}
        </Select>
        <Row justifyContent="flex-end" flexGrow={1} gap style={{ marginLeft: "auto" }}>
          <EventDictionaryAddButton websiteId={websiteId} />
        </Row>
      </Row>
      <LoadingPanel
        data={rows}
        isLoading={isLoading}
        isFetching={isFetching}
        error={error}
        height="100%"
        loadingIcon="spinner"
      >
        <Column overflow="auto" minHeight="0" className="event-dictionary-table">
          <DataTable data={rows} style={{ tableLayout: "fixed", minWidth: "1200px" }}>
            <DataColumn id="event_key" label="埋点Key" width="180px">
              {(row: TrackingEventRow) =>
                renderTooltipCell(getRowValue(row, ["event_key", "eventKey"]))
              }
            </DataColumn>
            <DataColumn id="zh_name" label="中文名称" width="160px">
              {(row: TrackingEventRow) =>
                renderTooltipCell(getRowValue(row, ["zh_name", "zhName"]))
              }
            </DataColumn>
            <DataColumn id="en_name" label="英文名称" width="160px">
              {(row: TrackingEventRow) =>
                renderTooltipCell(getRowValue(row, ["en_name", "enName"]))
              }
            </DataColumn>
            <DataColumn id="description" label="事件描述" width="220px">
              {(row: TrackingEventRow) =>
                renderTooltipCell(getRowValue(row, ["description"]))
              }
            </DataColumn>
            <DataColumn id="page_code" label="页面标识" width="140px">
              {(row: TrackingEventRow) =>
                renderCell(getRowValue(row, ["page_code", "pageCode"]))
              }
            </DataColumn>
            <DataColumn id="module_code" label="模块标识" width="160px">
              {(row: TrackingEventRow) =>
                renderCell(getRowValue(row, ["module_code", "moduleCode"]))
              }
            </DataColumn>
            <DataColumn id="event_type" label="事件类型" width="80px">
              {(row: TrackingEventRow) =>
                renderCell(
                  formatMappedValue(row, ["event_type", "eventType"], EVENT_TYPE_LABELS),
                )
              }
            </DataColumn>
            <DataColumn id="priority" label="优先级" width="70px">
              {(row: TrackingEventRow) =>
                renderCell(getRowValue(row, ["priority"]))
              }
            </DataColumn>
            <DataColumn id="owner" label="创建人" width="100px">
              {(row: TrackingEventRow) =>
                renderCell(getRowValue(row, ["owner"]))
              }
            </DataColumn>
            <DataColumn id="version" label="版本" width="80px">
              {(row: TrackingEventRow) =>
                renderCell(getRowValue(row, ["version"]))
              }
            </DataColumn>
            <DataColumn id="status" label="状态" width="90px">
              {(row: TrackingEventRow) =>
                renderTooltipCell(formatMappedValue(row, ["status"], STATUS_LABELS))
              }
            </DataColumn>
            <DataColumn id="created_at" label="创建时间" width="180px">
              {(row: TrackingEventRow) =>
                renderCell(formatDateTimeValue(row, ["createdAt", "created_at"]))
              }
            </DataColumn>
            <DataColumn id="updated_at" label="更新时间" width="180px">
              {(row: TrackingEventRow) =>
                renderCell(formatDateTimeValue(row, ["updatedAt", "updated_at"]))
              }
            </DataColumn>
            <DataColumn id="actions" label="操作" width="40px">
              {(row: TrackingEventRow) => (
                <EventDictionaryActionMenu
                  row={row}
                  onView={(id) => setViewId(id)}
                  onEdit={(id) => setEditId(id)}
                  onEnable={(id) => handleEnable(id)}
                  onDisable={(id) => handleDisable(id)}
                  onDelete={(target) => setDeleteTarget(target)}
                />
              )}
            </DataColumn>
          </DataTable>
        </Column>
      </LoadingPanel>
      <Modal
        isOpen={!!viewId}
        onOpenChange={(open) => {
          if (!open) {
            setViewId(null);
          }
        }}
        isDismissable
      >
        <Dialog title="查看字典" style={{ minWidth: 760 }}>
          {viewQuery.isLoading ? (
            <Loading placement="absolute" />
          ) : viewQuery.error ? (
            <ErrorMessage error={viewQuery.error} />
          ) : (
            <Column gap="3">
              {viewItems.map((item) => {
                const text =
                  item.value === null || item.value === undefined || item.value === ""
                    ? "-"
                    : String(item.value);
                return (
                  <Row key={item.label} alignItems="center" gap="3">
                    <Text weight="bold" style={{ width: 120 }}>
                      {item.label}
                    </Text>
                    <Text>{text}</Text>
                  </Row>
                );
              })}
            </Column>
          )}
        </Dialog>
      </Modal>
      <Modal
        isOpen={!!editId}
        onOpenChange={(open) => {
          if (!open) {
            setEditId(null);
          }
        }}
        isDismissable
      >
        <Dialog title="编辑字典" style={{ minWidth: 760 }}>
          {editQuery.isLoading ? (
            <Loading placement="absolute" />
          ) : editQuery.error ? (
            <ErrorMessage error={editQuery.error} />
          ) : (
            <EventDictionaryForm
              defaultValues={editDefaults}
              onSubmit={(formData: Record<string, any>) =>
                editId && handleUpdate(editId, formData, () => setEditId(null))
              }
              onClose={() => setEditId(null)}
              isPending={updateMutation.isPending}
              errorMessage={getErrorMessage(updateMutation.error as any)}
            />
          )}
        </Dialog>
      </Modal>
      <Modal
        isOpen={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
        isDismissable
      >
        <Dialog title="删除字典" style={{ width: 420 }}>
          <AlertDialog
            title="删除"
            onConfirm={() => {
              if (deleteTargetId) {
                handleDelete(deleteTargetId, () => setDeleteTarget(null));
              }
            }}
            onCancel={() => setDeleteTarget(null)}
            confirmLabel="删除"
            isDanger
          >
            <Row gap="1">确认归档该事件（软删除）？</Row>
          </AlertDialog>
        </Dialog>
      </Modal>
      {showPager && (
        <Row marginTop="6">
          <Pager
            page={data?.page ?? page}
            pageSize={currentPageSize}
            count={data?.count ?? 0}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
            alwaysShow
          />
        </Row>
      )}
    </Column>
  );
}
