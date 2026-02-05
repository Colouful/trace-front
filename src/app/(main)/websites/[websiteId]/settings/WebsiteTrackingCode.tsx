import { useState } from "react";
import { Column, Label, Row, Text, TextField } from "@umami/react-zen";
import { useConfig, useMessages, useWebsite } from "@/components/hooks";
import { Checkbox } from "@/components/ui/checkbox";

const SCRIPT_NAME = "script.js";
const TRACKING_SCRIPT_NAME = "tracking.js";

const buildInitDiyReportCode = (websiteId: string) =>
  [
    "if (window?.umamiTrace) {",
    "  window.umamiTrace.init({",
    "    appid: '应用id', //应用id 用于标识应用，例如：person_jdrisk_web",
    `    websiteId: '${websiteId}', //网站id`,
    "    store_pre: '存储前缀', //存储前缀；存储重试队列信息，每个项目对应一个存储前缀，例如：pre_person_jdrisk_web_",
    "    zuid: '设备id', //设备id 用于标识设备，每个设备对应一个设备id，例如：device_1234567890。可以为空",
    "    appver: '1.0.6', //应用版本 用于标识应用版本，例如：1.0.6",
    "    ugidName: '用户id的key值', //用户id的key值。例如：ugid。可以为空",
    "    tokenIdName: '存储在localstorage token的key值', //tokenIdName用来获取用户token的key值。例如：token。可以为空",
    "  });",
    "}",
  ].join("\n");

export function WebsiteTrackingCode({
  websiteId,
  hostUrl,
}: {
  websiteId: string;
  hostUrl?: string;
}) {
  const { formatMessage, messages, labels } = useMessages();
  const config = useConfig();
  const website = useWebsite();
  const [autoTrack, setAutoTrack] = useState(false);
  const [customTrack, setCustomTrack] = useState(true);
  const [tagEnabled, setTagEnabled] = useState(false);
  const [tagValue, setTagValue] = useState("");

  const trackerScriptName =
    config?.trackerScriptName?.split(",")?.map((n: string) => n.trim())?.[0] ||
    SCRIPT_NAME;

  const getScriptUrl = (scriptName: string) => {
    if (config?.cloudMode) {
      return `${import.meta.env.VITE_CLOUD_URL}/${scriptName}`;
    }

    return `${hostUrl || window?.location?.origin || ""}${
      import.meta.env.VITE_BASE_PATH || ""
    }/${scriptName}`;
  };

  const url = trackerScriptName?.startsWith("http")
    ? trackerScriptName
    : getScriptUrl(trackerScriptName);
  const trackingUrl = (() => {
    if (trackerScriptName?.startsWith("http")) {
      try {
        const scriptUrl = new URL(trackerScriptName);
        scriptUrl.pathname = scriptUrl.pathname.replace(
          /[^/]*$/,
          TRACKING_SCRIPT_NAME,
        );
        return scriptUrl.toString();
      } catch {
        return getScriptUrl(TRACKING_SCRIPT_NAME);
      }
    }
    return getScriptUrl(TRACKING_SCRIPT_NAME);
  })();

  const websiteHost = (() => {
    const domain = website?.domain || "";
    if (!domain) return "";
    try {
      const url = domain.startsWith("http") ? domain : `http://${domain}`;
      return new URL(url).host;
    } catch {
      return domain.replace(/^https?:\/\//, "").split("/")[0] || "";
    }
  })();

  const origin = window?.location?.origin || "";
  const getKeysApi = origin?.includes("localhost")
    ? `http://localhost/api/tracking/dict/keys?website_id=${websiteId}`
    : `${origin}/api/tracking/dict/keys?website_id=${websiteId}`;

  const codeLines = [
    "<script>",
    "  function insertTracker() {",
    `    if (window.location.host !== '${websiteHost}') return;`,
    "    var s = document.createElement('script');",
    "    s.async = true;",
    `    s.src = '${url}';`,
    `    s.setAttribute('data-website-id', '${websiteId}');`,
    "    s.setAttribute('data-exclude-hash', 'true');",
    ...(tagEnabled && tagValue
      ? [`    s.setAttribute('data-tag', '${tagValue}');`]
      : []),
    ...(autoTrack ? [] : ["    s.setAttribute('data-auto-track', 'false');"]),
    "    document.head.appendChild(s);",
    ...(customTrack
      ? [
          "    // 自定义上报收集",
          "    var t = document.createElement('script');",
          "    t.async = true;",
          `    t.src = '${trackingUrl}';`,
          `    t.setAttribute('data-website-id', '${websiteId}');`,
          `    t.setAttribute('data-get-keys-api', '${getKeysApi}');`,
          ...(autoTrack
            ? []
            : ["    t.setAttribute('data-open-router', 'true');"]),
          "    document.head.appendChild(t);",
        ]
      : []),
    "  }",
    "  window.onload = insertTracker;",
    "</script>",
  ];

  const code = codeLines.join("\n");

  const identifyCode = `// 基础示例：只上报用户名和租户名
window?.umami?.identify({ 
  userName: '张三', 
  tenantName: '某某公司' 
});

// 完整示例：可以添加任意自定义字段
window?.umami?.identify({ 
  userName: '张三',
  tenantName: '某某公司',
  userId: '12345',
  tenantId: 'tenant_001',
  department: '技术部',        // 部门
  role: 'admin',              // 角色
  email: 'user@example.com',  // 邮箱
  phone: '13800138000',       // 电话
  region: '北京',             // 地区
  level: 'VIP',               // 用户等级
  // ... 可以添加任何业务需要的字段
});`;

  const initDiyReportCode = buildInitDiyReportCode(websiteId);

  const manualReportCode = `
  router.afterEach((to, from) => {
    document.tempTitle = to.meta?.title || document.title;
  });
  `;

  const manualReportCodeExample = `
路由里面要设置meta.title，否则无法上报具体的页面title，就会采用系统的title即document.title。例子如下所示：
  {
    path: '/login',
    name: 'Login',
    meta: {
      title: '登录'
    },
    component: () => import('../views/Login/index.vue')
  }`;

  return (
    <Column gap>
      <Label>{formatMessage(labels.trackingCode)}</Label>
      <Text color="muted">{`若要统计本网站的访问数据，请将以下代码放置在 HTML 的 <head>...</head> 标签内。`}</Text>
      <Row alignItems="center" gap="2">
        <Checkbox
          checked={autoTrack}
          onCheckedChange={(value) => setAutoTrack(value === true)}
        />
        <Text color="muted">
          开启自动收集（关闭后会写入 data-auto-track=&quot;false&quot;）
        </Text>
      </Row>
      {!autoTrack && (
        <>
          <Text color="muted">
            关闭自动收集后，需要手动在页面路由切换时候对document.tempTitle进行赋值。例子如下所示：
            <pre>{manualReportCodeExample}</pre>
          </Text>
          <TextField
            value={manualReportCode}
            isReadOnly
            allowCopy
            asTextArea
            resize="none"
            className={"textHeightMid"}
          />
        </>
      )}
      <Row alignItems="center" gap="2">
        <Checkbox
          checked={customTrack}
          onCheckedChange={(value) => setCustomTrack(value === true)}
        />
        <Text color="muted">开启自定义上报（关闭后移除 tracking.js）</Text>
      </Row>
      <Row alignItems="center" gap="2">
        <Checkbox
          checked={tagEnabled}
          onCheckedChange={(value) => setTagEnabled(value === true)}
        />
        <Text color="muted">
          开启数据标签：如果您希望追踪器收集特定标签下的事件，可以在控制面板中按特定标签筛选事件。（数据标签：data-tag=&quot;标签名称&quot;（例如：data-tag=&quot;umami-eu&quot;））
        </Text>
      </Row>
      {tagEnabled && (
        <TextField
          value={tagValue}
          onChange={setTagValue}
          placeholder="请输入标签名称，例如：umami-eu"
        />
      )}
      <TextField
        value={code}
        isReadOnly
        allowCopy
        asTextArea
        resize="none"
        className={"textHeight"}
      />
      <Label>设置会话用户信息（可选）</Label>
      <Text color="muted">
        用户的业务信息，支持任意自定义字段。所有字段都会被存储到 session_data
        表中，可在 Sessions 详情页查看。
        <br />
        建议字段：userName（用户名）、tenantName（租户名）、userId（用户ID）、tenantId（租户ID）、department（部门）、role（角色）等。
      </Text>
      <TextField
        value={identifyCode}
        isReadOnly
        allowCopy
        asTextArea
        resize="none"
        className={"textHeight"}
      />

      {customTrack && (
        <>
          <Label>自定义上报收集初始化代码</Label>
          <Text color="muted">{`若要开启自定义上报收集，请将以下代码放置在 项目的启动文件（例如：main.ts）中。`}</Text>
          <TextField
            value={initDiyReportCode}
            isReadOnly
            allowCopy
            asTextArea
            resize="none"
            className={"textHeight"}
          />
        </>
      )}

      <Label>设置会话用户的唯一标识（可选）</Label>
      <Text color="muted">
        用户的登录名称或者用户id等。例如：
        {`window.umami.identify('Bob', { name: 'Bob', email: 'bob@aol.com' })`}
      </Text>
      <TextField
        value={identifyCode}
        isReadOnly
        allowCopy
        asTextArea
        resize="none"
        className={"textHeightLow"}
      />
    </Column>
  );
}
