import { useContext } from 'react';
import { WebsiteContext } from '@/app/(main)/websites/WebsiteProvider';
import type { Website } from '@/types/models';

export function useWebsite(): Website {
  const website = useContext(WebsiteContext);
  if (!website) {
    throw new Error('useWebsite must be used within WebsiteProvider');
  }
  return website;
}
