import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { deleteCategoryBySlug } from '@/lib/db-store';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    if (!slug || slug.length > 80) {
      return NextResponse.json({ error: 'Invalid category slug.' }, { status: 400 });
    }
    const deleted = await deleteCategoryBySlug(slug);
    if (!deleted) {
      return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, slug });
  } catch (error) {
    console.error('DELETE /api/admin/categories/[slug] failed:', error);
    return NextResponse.json(
      { error: 'Unable to delete category.' },
      { status: 500 }
    );
  }
}
