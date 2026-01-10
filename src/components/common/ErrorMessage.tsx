import { Column, Icon, Row, Text } from '@umami/react-zen';
import { useMessages } from '@/components/hooks';
import { AlertTriangle } from '@/components/icons';

export interface ErrorMessageProps {
  error?: unknown;
}

export function ErrorMessage({ error }: ErrorMessageProps = {} as ErrorMessageProps) {
  const { formatMessage, messages, getErrorMessage } = useMessages();

  // 尝试获取具体的错误消息
  const errorMessage = error ? getErrorMessage(error as any) : null;
  const displayMessage = errorMessage || formatMessage(messages.error);

  return (
    <Column alignItems="center" justifyContent="center" gap="2" padding="4">
      <Row alignItems="center" justifyContent="center" gap>
        <Icon>
          <AlertTriangle />
        </Icon>
        <Text>{displayMessage}</Text>
      </Row>
      {error && (error as any)?.status && (
        <Text style={{ fontSize: '0.875rem', opacity: 0.7 }}>
          {`错误代码: ${(error as any).status}`}
        </Text>
      )}
    </Column>
  );
}
