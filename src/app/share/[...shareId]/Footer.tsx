import { Row, Text } from '@umami/react-zen';
import { CURRENT_VERSION, APP_NAME, APP_HOMEPAGE_URL } from '@/lib/constants';

export function Footer() {
  return (
    <Row as="footer" paddingY="6" justifyContent="flex-end">
      <a href={APP_HOMEPAGE_URL} target="_blank">
        <Text weight="bold">{APP_NAME}</Text> {CURRENT_VERSION ? ` v${CURRENT_VERSION}` : ''}
      </a>
    </Row>
  );
}
