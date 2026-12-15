import { NextResponse } from 'next/server';
import { listProducts } from '@/lib/db-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await listProducts();
    return NextResponse.json({ products });
  } catch (error) {
    console.error('GET /api/products failed:', error);
    return NextResponse.json(
      { error: 'Unable to load hardware catalog right now.' },
      { status: 500 }
    );
  }
}
