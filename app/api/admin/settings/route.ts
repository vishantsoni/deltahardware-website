import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { getContactSettings, updateContactSettings } from '@/lib/db-store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const contactSettings = await getContactSettings();
    return NextResponse.json({ contactSettings });
  } catch (error) {
    console.error('GET /api/admin/settings failed:', error);
    return NextResponse.json(
      { error: 'Unable to load contact details.' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      email?: unknown;
      phone?: unknown;
    };

    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';

    if (!email || !phone) {
      return NextResponse.json(
        { error: 'Both email address and phone number are required.' },
        { status: 400 }
      );
    }

    const contactSettings = await updateContactSettings({ email, phone });
    return NextResponse.json({ contactSettings });
  } catch (error) {
    if (error instanceof Error && error.message === 'INVALID_EMAIL') {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message === 'INVALID_PHONE') {
      return NextResponse.json(
        { error: 'Please enter a valid phone number (digits, +, spaces, or hyphens).' },
        { status: 400 }
      );
    }
    console.error('PUT /api/admin/settings failed:', error);
    return NextResponse.json(
      { error: 'Unable to update contact details.' },
      { status: 500 }
    );
  }
}
