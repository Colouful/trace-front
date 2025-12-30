import { FormattedMessage, type MessageDescriptor, useIntl } from 'react-intl';
import { labels, messages } from '@/components/messages';
import type { ApiError } from '@/lib/types';

type FormatMessage = (
  descriptor: MessageDescriptor,
  values?: Record<string, string | number | boolean | null | undefined>,
  opts?: any,
) => string | null;

interface UseMessages {
  formatMessage: FormatMessage;
  messages: typeof messages;
  labels: typeof labels;
  getMessage: (id: string) => string;
  getErrorMessage: (error: ApiError) => string | undefined;
  FormattedMessage: typeof FormattedMessage;
}

export function useMessages(): UseMessages {
  const intl = useIntl();

  const getMessage = (id: string) => {
    const message = Object.values(messages).find(value => value.id === `message.${id}`);

    return message ? formatMessage(message) : id;
  };

  const getErrorMessage = (error: ApiError) => {
    if (!error) {
      return undefined;
    }

    // 优先使用 error.message（后端返回的友好错误消息）
    if (error?.message) {
      return error.message;
    }

    // 如果 code 是字符串，尝试查找对应的消息
    const code = error?.code;
    if (code && typeof code === 'string') {
      const message = getMessage(code);
      // 如果找到了消息（不是返回 code 本身），则使用它
      if (message !== code) {
        return message;
      }
    }

    // 默认返回通用错误消息
    return 'Unknown error';
  };

  const formatMessage = (
    descriptor: MessageDescriptor,
    values?: Record<string, string | number | boolean | null | undefined>,
    opts?: any,
  ) => {
    return descriptor ? intl.formatMessage(descriptor, values, opts) : null;
  };

  return { formatMessage, messages, labels, getMessage, getErrorMessage, FormattedMessage };
}
