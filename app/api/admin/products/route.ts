import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { createProduct } from '@/lib/db-store';

const ALLOWED_CATEGORIES = new Set([
  'Door Locks',
  'Window Stays',
  'Hinges & Latches',
]);

export async function POST(req: NextRequest) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name?: unknown;
      sku?: unknown;
      categoryLabel?: unknown;
      unitRateInr?: unknown;
      description?: unknown;
    };

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const sku = typeof body.sku === 'string' ? body.sku.trim() : '';
    const categoryLabel =
      typeof body.categoryLabel === 'string' ? body.categoryLabel.trim() : '';

    if (name.length < 2 || name.length > 200) {
      return NextResponse.json(
        { error: 'Product name must be between 2 and 200 characters.' },
        { status: 400 }
      );
    }
    if (!/^[A-Za-z0-9-]{2,64}$/.test(sku)) {
      return NextResponse.json(
        { error: 'SKU must contain only letters, numbers, and hyphens.' },
        { status: 400 }
      );
    }
    if (!ALLOWED_CATEGORIES.has(categoryLabel)) {
      return NextResponse.json(
        { error: 'Invalid hardware category.' },
        { status: 400 }
      );
    }

    const unitRateInr =
      typeof body.unitRateInr === 'number' && Number.isFinite(body.unitRateInr)
        ? Math.round(body.unitRateInr)
        : undefined;
    const description =
      typeof body.description === 'string' ? body.description.trim() : undefined;

    const product = await createProduct({
      name,
      sku,
      categoryLabel: categoryLabel as
        | 'Door Locks'
        | 'Window Stays'
        | 'Hinges & Latches',
      unitRateInr,
      description,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === 'SKU_EXISTS') {
      return NextResponse.json(
        { error: 'A hardware SKU with this code already exists.' },
        { status: 409 }
      );
    }
    console.error('POST /api/admin/products failed:', error);
    return NextResponse.json(
      { error: 'Unable to save new hardware SKU.' },
      { status: 500 }
    );
  }
}
