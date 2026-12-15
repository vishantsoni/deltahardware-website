import type { Metadata } from 'next';
import { AdminDashboardView } from '@/components/AdminDashboardView';

export const metadata: Metadata = {
  title: 'Admin Console — Operations & Catalogue',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
