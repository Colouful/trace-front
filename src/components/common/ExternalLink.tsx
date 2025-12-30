import { Icon, Row, Text } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { ExternalLink as LinkIcon } from '@/components/icons';

export function ExternalLink({
  href,
  children,
  ...props
}: { href: string; children: ReactNode; [key: string]: any }) {
  return (
    <Row alignItems="center" overflow="hidden" gap>
      <Text title={href} truncate>
        <a {...props} href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      </Text>
      <Icon size="sm" strokeColor="muted">
        <LinkIcon />
      </Icon>
    </Row>
  );
}
