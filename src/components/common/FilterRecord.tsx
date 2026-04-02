import { Button, Column, Grid, Icon, Label, ListItem, Select, TextField } from '@umami/react-zen';
import { useState } from 'react';
import { Empty } from '@/components/common/Empty';
import { useFilters, useFormat, useWebsiteValuesQuery } from '@/components/hooks';
import { X } from '@/components/icons';
import { isSearchOperator } from '@/lib/params';
import styles from './FilterRecord.module.css';

const FILTER_TYPES_WITH_PAGE_TITLE = new Set(['path', 'query']);

function filterOptionLabel(
  value: string,
  pageTitle: string | null | undefined,
  type: string,
): string {
  if (!FILTER_TYPES_WITH_PAGE_TITLE.has(type)) {
    return value;
  }
  const t = pageTitle?.trim();
  return t ? `${value} · ${t}` : value;
}

export interface FilterRecordProps {
  websiteId: string;
  type: string;
  startDate: Date;
  endDate: Date;
  name: string;
  operator: string;
  value: string;
  onSelect?: (name: string, value: any) => void;
  onRemove?: (name: string) => void;
  onChange?: (name: string, value: string) => void;
}

export function FilterRecord({
  websiteId,
  type,
  startDate,
  endDate,
  name,
  operator,
  value,
  onSelect,
  onRemove,
  onChange,
}: FilterRecordProps) {
  const { fields, operators } = useFilters();
  const [selected, setSelected] = useState(value);
  const [search, setSearch] = useState('');
  const { formatValue } = useFormat();
  const { data, isLoading } = useWebsiteValuesQuery({
    websiteId,
    type,
    search,
    startDate,
    endDate,
  });
  const isSearch = isSearchOperator(operator);
  type ValueRow = { value: string; pageTitle?: string | null };
  const items: ValueRow[] = (data?.filter(row => row.value) || []) as ValueRow[];

  const handleSearch = (value: string) => {
    setSearch(value);
  };

  const handleSelectOperator = (value: any) => {
    onSelect?.(name, value);
  };

  const handleSelectValue = (value: string) => {
    setSelected(value);
    onChange?.(name, value);
  };

  const renderValue = () => {
    if (FILTER_TYPES_WITH_PAGE_TITLE.has(type)) {
      const row = items.find(r => r.value === selected);
      return filterOptionLabel(selected, row?.pageTitle, type);
    }
    return formatValue(selected, type);
  };

  return (
    <Column>
      <Label>{fields.find(f => f.name === name)?.label}</Label>
      <Grid columns="1fr auto" gap>
        <Grid columns={{ xs: '1fr', md: '200px 1fr' }} gap>
          <Select
            items={operators.filter(({ type }) => type === 'string')}
            value={operator}
            onChange={handleSelectOperator}
          >
            {({ name, label }: any) => {
              return (
                <ListItem key={name} id={name}>
                  {label}
                </ListItem>
              );
            }}
          </Select>
          {isSearch && (
            <TextField value={selected} defaultValue={selected} onChange={handleSelectValue} />
          )}
          {!isSearch && (
            <Select
              items={items}
              value={selected}
              onChange={handleSelectValue}
              searchValue={search}
              renderValue={renderValue}
              onSearch={handleSearch}
              isLoading={isLoading}
              listProps={{ renderEmptyState: () => <Empty /> }}
              popoverProps={{ 
                className: styles.filterSelect,
              }}
              allowSearch
            >
              {items?.map(({ value, pageTitle }) => (
                <ListItem key={value} id={value}>
                  {filterOptionLabel(value, pageTitle, type)}
                </ListItem>
              ))}
            </Select>
          )}
        </Grid>
        <Column justifyContent="flex-start">
          <Button onPress={() => onRemove?.(name)}>
            <Icon>
              <X />
            </Icon>
          </Button>
        </Column>
      </Grid>
    </Column>
  );
}
