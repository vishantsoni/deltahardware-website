import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { approveDealerById } from '@/lib/db-store';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    if (!id || id.length > 64) {
      return NextResponse.json({ error: 'Invalid dealer ID.' }, { status: 400 });
    }
    const dealer = await approveDealerById(id);
    if (!dealer) {
      return NextResponse.json({ error: 'Dealer not found.' }, { status: 404 });
    }
    return NextResponse.json({ dealer });
  } catch (error) {
    console.error('PATCH /api/admin/dealers/[id] failed:', error);
    return NextResponse.json(
      { error: 'Unable to approve dealer.' },
      { status: 500 }
    );
  }
}
