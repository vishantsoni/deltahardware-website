import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { createCategory } from '@/lib/db-store';

export async function POST(req: NextRequest) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      label?: unknown;
      description?: unknown;
    };

    const label = typeof body.label === 'string' ? body.label.trim() : '';
    const description =
      typeof body.description === 'string' ? body.description.trim() : undefined;

    if (label.length < 2 || label.length > 120) {
      return NextResponse.json(
        { error: 'Category name must be between 2 and 120 characters.' },
        { status: 400 }
      );
    }

    const category = await createCategory({ label, description });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === 'CATEGORY_EXISTS') {
      return NextResponse.json(
        { error: 'A category with this name already exists.' },
        { status: 409 }
      );
    }
    if (error instanceof Error && error.message === 'INVALID_CATEGORY') {
      return NextResponse.json(
        { error: 'Category name must contain letters or numbers.' },
        { status: 400 }
      );
    }
    console.error('POST /api/admin/categories failed:', error);
    return NextResponse.json(
      { error: 'Unable to create hardware category.' },
      { status: 500 }
    );
  }
}
