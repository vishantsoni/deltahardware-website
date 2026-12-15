import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { updateQuote } from '@/lib/db-store';
import type { QuoteLineItem, QuoteStatus } from '@/lib/hardware-data';

const ALLOWED_STATUSES = new Set<QuoteStatus>(['Pending', 'Quoted', 'Dispatched']);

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
    if (!id || id.length > 40) {
      return NextResponse.json({ error: 'Invalid quote ID.' }, { status: 400 });
    }

    const body = (await req.json()) as {
      status?: unknown;
      notes?: unknown;
      lineItems?: unknown;
    };

    const updates: {
      status?: QuoteStatus;
      notes?: string;
      lineItems?: QuoteLineItem[];
    } = {};

    if (typeof body.status === 'string') {
      if (!ALLOWED_STATUSES.has(body.status as QuoteStatus)) {
        return NextResponse.json({ error: 'Invalid quote status.' }, { status: 400 });
      }
      updates.status = body.status as QuoteStatus;
    }

    if (typeof body.notes === 'string') {
      updates.notes = body.notes.slice(0, 2000);
    }

    if (Array.isArray(body.lineItems)) {
      const cleaned: QuoteLineItem[] = [];
      for (const raw of body.lineItems.slice(0, 100)) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as Record<string, unknown>;
        const sku = typeof item.sku === 'string' ? item.sku.trim() : '';
        const name = typeof item.name === 'string' ? item.name.trim() : '';
        const specLabel =
          typeof item.specLabel === 'string' ? item.specLabel.trim() : sku;
        const finish =
          typeof item.finish === 'string' ? item.finish.trim() : 'Matte Black';
        const qty = Number(item.qty);
        const unitRate = Number(item.unitRate);
        const rawImage = typeof item.image === 'string' ? item.image.trim() : '';
        const image =
          rawImage.startsWith('/') || rawImage.startsWith('https://')
            ? rawImage.slice(0, 500)
            : '';
        if (
          sku &&
          name &&
          Number.isFinite(qty) &&
          qty > 0 &&
          Number.isFinite(unitRate) &&
          unitRate > 0
        ) {
          cleaned.push({
            sku,
            name,
            specLabel,
            finish,
            qty: Math.round(qty),
            unitRate: Math.round(unitRate),
            image,
          });
        }
      }
      updates.lineItems = cleaned;
    }

    const updated = await updateQuote(id, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Quote not found.' }, { status: 404 });
    }

    return NextResponse.json({ quote: updated });
  } catch (error) {
    console.error('PATCH /api/admin/quotes/[id] failed:', error);
    return NextResponse.json(
      { error: 'Unable to update quote.' },
      { status: 500 }
    );
  }
}
