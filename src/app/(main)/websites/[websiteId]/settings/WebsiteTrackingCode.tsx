import { Column, Label, Text, TextField } from '@umami/react-zen';
import { useConfig, useMessages, useWebsite } from '@/components/hooks';

const SCRIPT_NAME = 'script.js';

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

  const trackerScriptName =
    config?.trackerScriptName?.split(',')?.map((n: string) => n.trim())?.[0] || SCRIPT_NAME;

  const getUrl = () => {
    if (config?.cloudMode) {
      return `${import.meta.env.VITE_CLOUD_URL}/${trackerScriptName}`;
    }

    return `${hostUrl || window?.location?.origin || ''}${
      import.meta.env.VITE_BASE_PATH || ''
    }/${trackerScriptName}`;
  };

  const url = trackerScriptName?.startsWith('http') ? trackerScriptName : getUrl();

  const websiteHost = (() => {
    const domain = website?.domain || '';
    if (!domain) return '';
    try {
      const url = domain.startsWith('http') ? domain : `http://${domain}`;
      return new URL(url).host;
    } catch {
      return domain.replace(/^https?:\/\//, '').split('/')[0] || '';
    }
  })();

  const code = `<script>
  function insertTracker() {
    if (window.location.host !== '${websiteHost}') return;
    var s = document.createElement('script');
    s.async = true;
    s.src = '${url}';
    s.setAttribute('data-website-id', '${websiteId}');
    document.head.appendChild(s);
  }
  window.onload = insertTracker;
</script>`;

  return (
    <Column gap>
      <Label>{formatMessage(labels.trackingCode)}</Label>
      <Text color="muted">{`若要统计本网站的访问数据，请将以下代码放置在 HTML 的 <head>...</head> 标签内。`}</Text>
      <TextField value={code} isReadOnly allowCopy asTextArea resize='none' className={'textHeight'}/>
    </Column>
  );
}
