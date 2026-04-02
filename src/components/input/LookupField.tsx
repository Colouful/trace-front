import { ComboBox, type ComboBoxProps, ListItem, Loading, useDebounce } from '@umami/react-zen';
import { endOfDay, subMonths } from 'date-fns';
import { type SetStateAction, useMemo, useState } from 'react';
import { Empty } from '@/components/common/Empty';
import { useMessages, useWebsiteValuesQuery } from '@/components/hooks';
import styles from './LookupField.module.css';

/** 与 /values 中 path、query 类型一致，接口会返回 pageTitle 便于下拉展示 */
const VALUES_TYPES_WITH_PAGE_TITLE = new Set(['path', 'query']);

function optionLabelWithPageTitle(
  value: string,
  pageTitle: string | null | undefined,
): string {
  const t = pageTitle?.trim();
  return t ? `${value} · ${t}` : value;
}

export interface LookupFieldProps extends ComboBoxProps {
  websiteId: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
}

export function LookupField({ websiteId, type, value, onChange, ...props }: LookupFieldProps) {
  const { formatMessage, messages } = useMessages();
  const [search, setSearch] = useState(value);
  const searchValue = useDebounce(search, 300);
  const startDate = subMonths(endOfDay(new Date()), 6);
  const endDate = endOfDay(new Date());

  const { data, isLoading } = useWebsiteValuesQuery({
    websiteId,
    type,
    search: searchValue,
    startDate,
    endDate,
  });

  const items: string[] = useMemo(() => {
    return data?.map((row: { value: string }) => row.value) || [];
  }, [data]);

  const pageTitleByValue = useMemo((): Map<string, string | null> => {
    if (!data || !VALUES_TYPES_WITH_PAGE_TITLE.has(type)) {
      return new Map();
    }
    const entries: [string, string | null][] = data.map(
      (row: { value: string; pageTitle?: string | null }) => [
        row.value,
        row.pageTitle ?? null,
      ],
    );
    return new Map(entries);
  }, [data, type]);

  const handleSearch = (value: SetStateAction<string>) => {
    setSearch(value);
  };

  return (
    <ComboBox
      aria-label="LookupField"
      {...props}
      items={items}
      inputValue={value}
      onInputChange={value => {
        handleSearch(value);
        onChange?.(value);
      }}
      formValue="text"
      allowsEmptyCollection
      allowsCustomValue
      renderEmptyState={() =>
        isLoading ? (
          <Loading placement="center" icon="dots" />
        ) : (
          <Empty message={formatMessage(messages.noResultsFound)} />
        )
      }
      popoverProps={{ 
        className: styles.lookupFieldPopover
      }}
    >
      {items.map(item => (
        <ListItem key={item} id={item}>
          {VALUES_TYPES_WITH_PAGE_TITLE.has(type)
            ? optionLabelWithPageTitle(item, pageTitleByValue.get(item))
            : item}
        </ListItem>
      ))}
    </ComboBox>
  );
}

