import type { Metadata } from 'next';
import { AdminDealersView } from '@/components/AdminDealersView';

export const metadata: Metadata = {
  title: 'Admin Console — Dealers & Partners',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDealersPage() {
  return <AdminDealersView />;
}
