import {
  Button,
  Column,
  Form,
  FormButtons,
  FormSubmitButton,
  Icon,
  IconLabel,
  Label,
  Row,
  Switch,
  TextField,
} from '@umami/react-zen';
import { RefreshCcw } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useConfig, useMessages, useUpdateQuery } from '@/components/hooks';
import { getRandomChars } from '@/lib/generate';

const generateId = () => getRandomChars(16);

export interface WebsiteShareFormProps {
  websiteId: string;
  shareId?: string;
  onSave?: () => void;
  onClose?: () => void;
}

export function WebsiteShareForm({ websiteId, shareId, onSave, onClose }: WebsiteShareFormProps) {
  const { formatMessage, labels, messages, getErrorMessage } = useMessages();
  const [currentId, setCurrentId] = useState(shareId);
  const { mutateAsync, error, touch, toast } = useUpdateQuery(`/websites/${websiteId}`);
  const { cloudMode } = useConfig();

  const getUrl = useCallback((shareId: string | null | undefined) => {
    if (!shareId) {
      return '';
    }
    if (cloudMode) {
      return `${import.meta.env.VITE_CLOUD_URL}/share/${shareId}`;
    }

    return `${window?.location.origin}${import.meta.env.VITE_BASE_PATH || ''}/share/${shareId}`;
  }, [cloudMode]);

  const handleGenerate = () => {
    setCurrentId(generateId());
  };

  const handleSwitch = () => {
    setCurrentId(currentId ? null : generateId());
  };

  const handleSave = async () => {
    const data = {
      shareId: currentId,
    };
    await mutateAsync(data, {
      onSuccess: async () => {
        toast(formatMessage(messages.saved));
        touch(`website:${websiteId}`);
        onSave?.();
        onClose?.();
      },
    });
  };

  const url = useMemo(() => {
    return currentId ? getUrl(currentId) : '';
  }, [currentId, getUrl]);

  return (
    <Form onSubmit={handleSave} error={getErrorMessage(error)} values={{ url }}>
      <Column gap>
        <Switch isSelected={!!currentId} onChange={handleSwitch}>
          {formatMessage(labels.enableShareUrl)}
        </Switch>
        {currentId && url && (
          <Row alignItems="flex-end" gap>
            <Column flexGrow={1}>
              <Label>{formatMessage(labels.shareUrl)}</Label>
              <Row alignItems="center" gap>
                <TextField
                  value={url}
                  isReadOnly
                  allowCopy
                  style={{ width: '100%' }}
                />
                <Button onPress={handleGenerate} variant="quiet">
                  <Icon>
                    <RefreshCcw />
                  </Icon>
                </Button>
              </Row>
            </Column>
          </Row>
        )}
        {
          currentId && <>
          <FormButtons justifyContent="flex-end">
          <Row alignItems="center" gap>
            {onClose && <Button onPress={onClose}>{formatMessage(labels.cancel)}</Button>}
            <FormSubmitButton isDisabled={false}>{formatMessage(labels.save)}</FormSubmitButton>
          </Row>
        </FormButtons>
        </>
        }
      </Column>
    </Form>
  );
}
