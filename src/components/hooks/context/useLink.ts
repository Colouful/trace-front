import { useContext } from 'react';
import { LinkContext } from '@/app/(main)/links/LinkProvider';
import type { Link } from '@/types/models';

export function useLink(): Link {
  const link = useContext(LinkContext);
  if (!link) {
    throw new Error('useLink must be used within LinkProvider');
  }
  return link;
}
