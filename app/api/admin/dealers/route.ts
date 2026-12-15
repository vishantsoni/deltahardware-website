import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { createDealer } from '@/lib/db-store';
import type { DealerTier } from '@/lib/hardware-data';

const ALLOWED_TIERS = new Set<DealerTier>(['Platinum', 'Contractor']);

export async function POST(req: NextRequest) {
  const admin = verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name?: unknown;
      cityAndPhone?: unknown;
      tier?: unknown;
    };

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const cityAndPhone =
      typeof body.cityAndPhone === 'string' ? body.cityAndPhone.trim() : '';
    const tier = typeof body.tier === 'string' ? body.tier.trim() : '';

    if (name.length < 2 || name.length > 180) {
      return NextResponse.json(
        { error: 'Please provide a valid firm or showroom name.' },
        { status: 400 }
      );
    }
    if (cityAndPhone.length < 3 || cityAndPhone.length > 180) {
      return NextResponse.json(
        { error: 'Please provide city and phone details.' },
        { status: 400 }
      );
    }
    if (!ALLOWED_TIERS.has(tier as DealerTier)) {
      return NextResponse.json(
        { error: 'Invalid partner tier.' },
        { status: 400 }
      );
    }

    const dealer = await createDealer({
      name,
      cityAndPhone,
      tier: tier as DealerTier,
    });

    return NextResponse.json({ dealer }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/dealers failed:', error);
    return NextResponse.json(
      { error: 'Unable to register B2B partner.' },
      { status: 500 }
    );
  }
}
