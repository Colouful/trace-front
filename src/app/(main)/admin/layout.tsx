import type { Metadata } from 'next';
import { AdminLayout } from './AdminLayout';

export default function ({ children }) {
  if (import.meta.env.VITE_CLOUD_MODE) {
    return null;
  }

  return <AdminLayout>{children}</AdminLayout>;
}

