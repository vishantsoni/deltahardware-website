import { NextRequest, NextResponse } from 'next/server';
import {
  hasEnvAdminPasscode,
  hashPassword,
  signAdminToken,
} from '@/lib/admin-auth';
import { createFirstAdminUser } from '@/lib/db-store';

export async function POST(req: NextRequest) {
  try {
    if (hasEnvAdminPasscode()) {
      return NextResponse.json(
        { error: 'Admin setup is disabled while ADMIN_PASSCODE is configured.' },
        { status: 409 }
      );
    }

    const body = (await req.json()) as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (name.length < 2 || name.length > 150) {
      return NextResponse.json(
        { error: 'Please enter a valid admin name.' },
        { status: 400 }
      );
    }
    if (!email.includes('@') || email.length < 5 || email.length > 190) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: 'Password must be between 8 and 128 characters.' },
        { status: 400 }
      );
    }

    const passwordHash = hashPassword(password);
    const created = await createFirstAdminUser({ name, email, passwordHash });
    const token = signAdminToken(created.email, created.name);

    return NextResponse.json(
      {
        token,
        admin: { email: created.email, name: created.name },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'ADMIN_ALREADY_CLAIMED') {
      return NextResponse.json(
        { error: 'An admin account is already configured. Please sign in.' },
        { status: 409 }
      );
    }
    console.error('POST /api/admin/auth/setup failed:', error);
    return NextResponse.json(
      { error: 'Unable to complete admin setup.' },
      { status: 500 }
    );
  }
}
