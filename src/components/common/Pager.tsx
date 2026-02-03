import { useState, KeyboardEvent } from "react";
import { Button, Icon, Row, Text } from "@umami/react-zen";
import { useMessages } from "@/components/hooks";
import { ChevronRight } from "@/components/icons";
import { Input } from "@/components/ui/input";

export interface PagerProps {
  page: string | number;
  pageSize: string | number;
  count: string | number;
  onPageChange: (nextPage: number) => void;
  className?: string;
  alwaysShow?: boolean;
}

export function Pager({ page, pageSize, count, onPageChange, alwaysShow }: PagerProps) {
  const { formatMessage, labels } = useMessages();
  const maxPage = pageSize && count ? Math.ceil(+count / +pageSize) : 0;
  const lastPage = page === maxPage;
  const firstPage = page === 1;
  const [inputValue, setInputValue] = useState("");

  if (count === 0 || !maxPage) {
    return null;
  }

  const handlePageChange = (value: number) => {
    const nextPage = +page + +value;

    if (nextPage > 0 && nextPage <= maxPage) {
      onPageChange(nextPage);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 只允许输入数字
    if (value === "" || /^\d+$/.test(value)) {
      setInputValue(value);
    }
  };

  const handleGoToPage = () => {
    const pageNum = parseInt(inputValue, 10);
    if (pageNum >= 1 && pageNum <= maxPage) {
      onPageChange(pageNum);
      setInputValue("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleGoToPage();
    }
  };

  if (maxPage === 1 && !alwaysShow) {
    return null;
  }

  return (
    <Row
      alignItems="center"
      justifyContent="space-between"
      gap="3"
      flexGrow={1}
    >
      <Text>
        {formatMessage(labels.numberOfRecords, { x: count.toLocaleString() })}
      </Text>
      <Row alignItems="center" justifyContent="flex-end" gap="3">
        <Text>
          {formatMessage(labels.pageOf, {
            current: page.toLocaleString(),
            total: maxPage.toLocaleString(),
          })}
        </Text>
        <Row gap="2" alignItems="center">
          <Button
            variant="outline"
            onPress={() => handlePageChange(-1)}
            isDisabled={firstPage}
          >
            <Icon size="sm" rotate={180}>
              <ChevronRight />
            </Icon>
          </Button>
          <Button
            variant="outline"
            onPress={() => handlePageChange(1)}
            isDisabled={lastPage}
          >
            <Icon size="sm">
              <ChevronRight />
            </Icon>
          </Button>
          <Row gap="1" alignItems="center">
            <Text size="2">跳转到</Text>
            <Input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="页码"
              style={{
                width: "80px",
                height: "32px",
                fontSize: "14px",
                padding: "4px 8px",
              }}
            />
            <Button
              variant="outline"
              onPress={handleGoToPage}
              isDisabled={!inputValue}
            >
              跳转
            </Button>
          </Row>
        </Row>
      </Row>
    </Row>
  );
}
