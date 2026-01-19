import { Column, Grid, Label, Text } from "@umami/react-zen";
import { LoadingPanel } from "@/components/common/LoadingPanel";
import { useEventDataQuery } from "@/components/hooks";
import ReplayInputEvent from "./comp/ReplayInputEvent";

const keyMap = {
  val: "输入框值",
  startTime: "开始时间戳",
  endTime: "结束时间戳",
  stayTime: "停留时长(ms)",
  eleId: "元素ID",
  mid: "模块ID",
  appid: "应用ID",
  ctime: "采集时间戳",
  zuid: "用户ID",
  ua: "用户代理",
  pageId: "页面ID",
  event: "事件类型",
  path: "页面路径",
  ugid: "用户组ID",
  district: "地区",
  version: "版本号",
  appver: "应用版本",
  ch: "渠道",
  tokenId: "令牌ID",
  sessionId: "会话ID",
  uniqueId: "唯一ID",
};

export function EventData({
  websiteId,
  eventId,
}: {
  websiteId: string;
  eventId: string;
}) {
  const { data, isLoading, error } = useEventDataQuery(websiteId, eventId);
  const isAcq02 = data?.some(
    ({ dataKey, stringValue }) =>
      dataKey === "mid" && ["ACQ02"].includes(stringValue)
  );
  const tempDataVal = data?.filter(({ dataKey }) => dataKey === "val") || [];
  const tempDataOther = data?.filter(({ dataKey }) => dataKey !== "val") || [];
  if (tempDataVal.length > 0) {
    tempDataOther.push(...tempDataVal);
  }
  return (
    <LoadingPanel isLoading={isLoading} error={error} >
      <Grid columns="1fr 1fr" gap="5">
        {tempDataOther?.map(({ dataKey, stringValue }) => {
          let tempVal = "";
          if (dataKey === "val") {
            tempVal = stringValue ?? "-";
          }
          return (
            <Column key={dataKey}>
              <Label>
                {keyMap[dataKey] && (
                  <span className="textPrimary">{keyMap[dataKey]}-</span>
                )}
                <span className="textPrimary">{dataKey}</span>
              </Label>
              <Text as="div" style={{ maxWidth: 400, wordBreak: "break-all" }}>
                {stringValue ?? "-"}
              </Text>
              {isAcq02 && dataKey === "val" && stringValue && (
                <div style={{ maxWidth: 400, marginTop: 10 }}>
                  <ReplayInputEvent raw={stringValue} />
                </div>
              )}
            </Column>
          );
        })}
      </Grid>
    </LoadingPanel>
  );
}
