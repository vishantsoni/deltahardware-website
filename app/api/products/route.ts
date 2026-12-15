import { NextResponse } from 'next/server';
import { listCategories, listProducts } from '@/lib/db-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [products, categories] = await Promise.all([
      listProducts(),
      listCategories(),
    ]);
    return NextResponse.json({ products, categories });
  } catch (error) {
    console.error('GET /api/products failed:', error);
    return NextResponse.json(
      { error: 'Unable to load hardware catalog right now.' },
      { status: 500 }
    );
  }
}
