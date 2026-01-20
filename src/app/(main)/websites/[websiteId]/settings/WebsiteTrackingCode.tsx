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

  const code = `<script>\n    if(window.location.host === '${websiteHost}'){\n        var s = document.createElement('script');\n        s.defer=true;\n        s.src='${url}';\n        s.setAttribute('data-website-id','${websiteId}');\n        document.body.appendChild(s);\n     }\n</script>`;

  return (
    <Column gap>
      <Label>{formatMessage(labels.trackingCode)}</Label>
      <Text color="muted">{formatMessage(messages.trackingCode)}</Text>
      <TextField value={code} isReadOnly allowCopy asTextArea resize='none' className={'textHeight'}/>
    </Column>
  );
}
