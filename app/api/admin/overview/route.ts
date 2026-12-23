import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import {
  getContactSettings,
  listCategories,
  listDealers,
  listProducts,
  listQuotes,
} from '@/lib/db-store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [categories, products, quotes, dealers, contactSettings] =
      await Promise.all([
        listCategories(),
        listProducts(),
        listQuotes(),
        listDealers(),
        getContactSettings(),
      ]);

    return NextResponse.json({
      admin: { email: admin.sub, name: admin.name },
      categories,
      products,
      quotes,
      dealers,
      contactSettings,
    });
  } catch (error) {
    console.error('GET /api/admin/overview failed:', error);
    return NextResponse.json(
      { error: 'Unable to load admin operations data.' },
      { status: 500 }
    );
  }
}
