import { NextRequest, NextResponse } from 'next/server';
import { hasEnvAdminPasscode, verifyAdminRequest } from '@/lib/admin-auth';
import { countAdminUsers } from '@/lib/db-store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const tokenPayload = verifyAdminRequest(req);
    const envPasscodeConfigured = hasEnvAdminPasscode();

    if (envPasscodeConfigured) {
      return NextResponse.json({
        authMode: 'passcode',
        setupRequired: false,
        authenticated: Boolean(tokenPayload),
        admin: tokenPayload
          ? { email: tokenPayload.sub, name: tokenPayload.name }
          : null,
      });
    }

    const adminCount = await countAdminUsers();
    return NextResponse.json({
      authMode: 'account',
      setupRequired: adminCount === 0,
      authenticated: Boolean(tokenPayload),
      admin: tokenPayload
        ? { email: tokenPayload.sub, name: tokenPayload.name }
        : null,
    });
  } catch (error) {
    console.error('GET /api/admin/auth/status failed:', error);
    return NextResponse.json(
      { error: 'Unable to verify admin status.' },
      { status: 500 }
    );
  }
}
