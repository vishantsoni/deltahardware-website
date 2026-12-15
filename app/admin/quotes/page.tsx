import { AdminQuoteBuilderView } from '@/components/AdminQuoteBuilderView';

export default async function AdminQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  return <AdminQuoteBuilderView initialQuoteId={id} />;
}
