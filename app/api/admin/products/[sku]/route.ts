import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { deleteProductBySku, toggleProductStockStatus } from '@/lib/db-store';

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
