import { NextResponse } from 'next/server';
import { getContactSettings } from '@/lib/db-store';
import { DEFAULT_CONTACT_SETTINGS } from '@/lib/hardware-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const contactSettings = await getContactSettings();
    return NextResponse.json({ contactSettings });
  } catch (error) {
    console.error('GET /api/settings failed:', error);
    return NextResponse.json({ contactSettings: DEFAULT_CONTACT_SETTINGS });
  }
}
