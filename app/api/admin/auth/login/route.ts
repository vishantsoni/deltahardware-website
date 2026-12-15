import { NextRequest, NextResponse } from 'next/server';
import {
  hasEnvAdminPasscode,
  signAdminToken,
  verifyEnvPasscode,
  verifyPassword,
} from '@/lib/admin-auth';
import { findAdminByEmail } from '@/lib/db-store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: unknown;
      password?: unknown;
    };

    const password = typeof body.password === 'string' ? body.password : '';
    if (!password) {
      return NextResponse.json(
        { error: 'Password is required.' },
        { status: 400 }
      );
    }

    // Configured server ADMIN_PASSCODE always takes precedence
    if (hasEnvAdminPasscode()) {
      if (!verifyEnvPasscode(password)) {
        return NextResponse.json(
          { error: 'Invalid admin credentials.' },
          { status: 401 }
        );
      }
      const token = signAdminToken('admin@deltahardware.in', 'DELTAHARDWARE Admin');
      return NextResponse.json({
        token,
        admin: { email: 'admin@deltahardware.in', name: 'DELTAHARDWARE Admin' },
      });
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const user = await findAdminByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const token = signAdminToken(user.email, user.name);
    return NextResponse.json({
      token,
      admin: { email: user.email, name: user.name },
    });
  } catch (error) {
    console.error('POST /api/admin/auth/login failed:', error);
    return NextResponse.json(
      { error: 'Unable to sign in right now.' },
      { status: 500 }
    );
  }
}
