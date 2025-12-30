import type { Metadata } from 'next';
import { SettingsLayout } from './SettingsLayout';

export default function ({ children }) {
  if (import.meta.env.VITE_CLOUD_MODE) {
    return null;
  }

  return <SettingsLayout>{children}</SettingsLayout>;
}

