import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import {
  deleteProductBySku,
  toggleProductStockStatus,
  updateProductBySku,
} from '@/lib/db-store';
import type { ProductAttributeVariant } from '@/lib/hardware-data';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { sku } = await context.params;
    if (!sku || sku.length > 64) {
      return NextResponse.json({ error: 'Invalid SKU.' }, { status: 400 });
    }

    const body = (await req.json()) as {
      name?: unknown;
      category?: unknown;
      categoryLabel?: unknown;
      description?: unknown;
      unitRateInr?: unknown;
      image?: unknown;
      attributes?: unknown;
    };

    const name = typeof body.name === 'string' ? body.name.trim() : undefined;
    if (name !== undefined && (name.length < 2 || name.length > 200)) {
      return NextResponse.json(
        { error: 'Product name must be between 2 and 200 characters.' },
        { status: 400 }
      );
    }

    const categoryLabel =
      typeof body.categoryLabel === 'string'
        ? body.categoryLabel.trim()
        : undefined;
    const category =
      typeof body.category === 'string' ? body.category.trim() : undefined;
    const description =
      typeof body.description === 'string' ? body.description.trim() : undefined;
    const unitRateInr =
      typeof body.unitRateInr === 'number' &&
      Number.isFinite(body.unitRateInr) &&
      body.unitRateInr > 0
        ? Math.round(body.unitRateInr)
        : undefined;
    const image =
      typeof body.image === 'string' ? body.image.trim() : undefined;
    const attributes = Array.isArray(body.attributes)
      ? (body.attributes as ProductAttributeVariant[])
      : undefined;

    const updated = await updateProductBySku(sku, {
      name,
      category,
      categoryLabel,
      description,
      unitRateInr,
      image,
      attributes,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error('PUT /api/admin/products/[sku] failed:', error);
    return NextResponse.json(
      { error: 'Unable to update product.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { sku } = await context.params;
    if (!sku || sku.length > 64) {
      return NextResponse.json({ error: 'Invalid SKU.' }, { status: 400 });
    }
    const updated = await toggleProductStockStatus(sku);
    if (!updated) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error('PATCH /api/admin/products/[sku] failed:', error);
    return NextResponse.json(
      { error: 'Unable to update stock status.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ sku: string }> }
) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { sku } = await context.params;
    if (!sku || sku.length > 64) {
      return NextResponse.json({ error: 'Invalid SKU.' }, { status: 400 });
    }
    const deleted = await deleteProductBySku(sku);
    if (!deleted) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, sku });
  } catch (error) {
    console.error('DELETE /api/admin/products/[sku] failed:', error);
    return NextResponse.json(
      { error: 'Unable to delete product.' },
      { status: 500 }
    );
  }
}
