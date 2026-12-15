import type { Metadata } from 'next';
import { AdminQuoteBuilderView } from '@/components/AdminQuoteBuilderView';

export const metadata: Metadata = {
  title: 'Admin Console — Quote Builder',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  return <AdminQuoteBuilderView initialQuoteId={id} />;
}
