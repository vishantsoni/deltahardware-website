import { NextRequest, NextResponse } from 'next/server';
import { createQuoteRequest } from '@/lib/db-store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      customerName?: unknown;
      contactInfo?: unknown;
      requirement?: unknown;
      items?: unknown;
    };

    const customerName =
      typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const contactInfo =
      typeof body.contactInfo === 'string' ? body.contactInfo.trim() : '';
    const requirement =
      typeof body.requirement === 'string' ? body.requirement.trim() : undefined;

    if (customerName.length < 2 || customerName.length > 180) {
      return NextResponse.json(
        { error: 'Please provide a valid name or firm.' },
        { status: 400 }
      );
    }
    if (contactInfo.length < 4 || contactInfo.length > 180) {
      return NextResponse.json(
        { error: 'Please provide a valid email or phone number.' },
        { status: 400 }
      );
    }

    const sanitizedItems: {
      sku: string;
      name: string;
      finish: string;
      qty: number;
    }[] = [];

    if (Array.isArray(body.items)) {
      for (const raw of body.items.slice(0, 50)) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as Record<string, unknown>;
        const sku = typeof item.sku === 'string' ? item.sku.trim() : '';
        const name = typeof item.name === 'string' ? item.name.trim() : '';
        const finish =
          typeof item.finish === 'string' ? item.finish.trim() : 'Matte Black';
        const qty = Number(item.qty);
        if (sku && name && Number.isFinite(qty) && qty > 0) {
          sanitizedItems.push({ sku, name, finish, qty: Math.round(qty) });
        }
      }
    }

    const created = await createQuoteRequest({
      customerName,
      contactInfo,
      requirement,
      items: sanitizedItems,
    });

    return NextResponse.json({ quote: created }, { status: 201 });
  } catch (error) {
    console.error('POST /api/quotes failed:', error);
    return NextResponse.json(
      { error: 'Unable to submit your quote request right now.' },
      { status: 500 }
    );
  }
}
