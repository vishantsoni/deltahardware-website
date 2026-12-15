import { ProductDetailsView } from '@/components/ProductDetailsView';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ sku: string }>;
}) {
  const { sku } = await params;
  return <ProductDetailsView sku={sku} />;
}
