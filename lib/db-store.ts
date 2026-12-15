import crypto from 'node:crypto';
import type mysql from 'mysql2/promise';
import {
  BRAND_IMAGES,
  DealerPartner,
  DealerStatus,
  DealerTier,
  FinishName,
  HardwareProduct,
  INITIAL_DEALERS,
  INITIAL_PRODUCTS,
  INITIAL_QUOTES,
  ProductCategory,
  QuoteLineItem,
  QuoteRequestRecord,
  QuoteStatus,
  StockStatus,
} from '@/lib/hardware-data';
import { ensureMysqlReady, isMysqlConfigured } from '@/lib/mysql';

export interface AdminUserRecord {
  id: number;
  email: string;
  name: string;
  passwordHash: string;
  role: string;
}

interface MemoryStore {
  products: HardwareProduct[];
  quotes: QuoteRequestRecord[];
  dealers: DealerPartner[];
  adminUsers: AdminUserRecord[];
}

declare global {
  var __deltaMemoryStore: MemoryStore | undefined;
}

function getMemoryStore(): MemoryStore {
  if (!globalThis.__deltaMemoryStore) {
    globalThis.__deltaMemoryStore = {
      products: structuredClone(INITIAL_PRODUCTS),
      quotes: structuredClone(INITIAL_QUOTES),
      dealers: structuredClone(INITIAL_DEALERS),
      adminUsers: [],
    };
  }
  return globalThis.__deltaMemoryStore;
}

function parseJsonColumn<T>(val: unknown, fallback: T): T {
  if (val == null) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function mapProductRow(row: mysql.RowDataPacket): HardwareProduct {
  return {
    sku: String(row.sku),
    name: String(row.name),
    category: row.category as ProductCategory,
    categoryLabel: String(row.category_label),
    subtitleTag: String(row.subtitle_tag),
    badgeText: row.badge_text ? String(row.badge_text) : undefined,
    description: String(row.description),
    image: String(row.image),
    galleryImages: parseJsonColumn<{ src: string; alt: string }[]>(
      row.gallery_images_json,
      []
    ),
    finishes: parseJsonColumn<FinishName[]>(row.finishes_json, ['Matte Black']),
    defaultFinish: String(row.default_finish) as FinishName,
    quickSpec: String(row.quick_spec),
    footerMeta: String(row.footer_meta),
    sizes: parseJsonColumn<string[]>(row.sizes_json, ['Standard Spec']),
    unitRateInr: Number(row.unit_rate_inr),
    stockStatus: String(row.stock_status) as StockStatus,
    showInCatalogueGrid: Boolean(row.show_in_catalogue_grid),
    mechanicalSpecs: parseJsonColumn<{ label: string; value: string }[]>(
      row.mechanical_specs_json,
      []
    ),
    durabilitySpecs: parseJsonColumn<{ label: string; value: string }[]>(
      row.durability_specs_json,
      []
    ),
    cutoutNotes: String(row.cutout_notes),
  };
}

export async function listProducts(): Promise<HardwareProduct[]> {
  if (!isMysqlConfigured()) {
    return getMemoryStore().products;
  }
  try {
    const pool = await ensureMysqlReady();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT * FROM products ORDER BY created_at DESC, sku ASC'
    );
    return rows.map(mapProductRow);
  } catch (error) {
    console.error('MySQL listProducts error:', error);
    throw new Error('Failed to load products', { cause: error });
  }
}

export async function createProduct(input: {
  name: string;
  sku: string;
  categoryLabel: 'Door Locks' | 'Window Stays' | 'Hinges & Latches';
  unitRateInr?: number;
  description?: string;
}): Promise<HardwareProduct> {
  const categoryMap: Record<
    'Door Locks' | 'Window Stays' | 'Hinges & Latches',
    { category: ProductCategory; image: string; quickSpec: string; rate: number }
  > = {
    'Door Locks': {
      category: 'locks',
      image: BRAND_IMAGES.prodMortiseHandle,
      quickSpec: 'Case: 85mm · Door: 35–55mm · MOQ: 5 sets',
      rate: 1950,
    },
    'Window Stays': {
      category: 'stays',
      image: BRAND_IMAGES.prodWindowStay,
      quickSpec: 'Track: 300mm · Load: 28kg · MOQ: 10 pairs',
      rate: 480,
    },
    'Hinges & Latches': {
      category: 'hinges',
      image: BRAND_IMAGES.prodConcealedHinge,
      quickSpec: 'Load: 80kg/pair · 304 Stainless · MOQ: 6 pcs',
      rate: 1200,
    },
  };

  const meta = categoryMap[input.categoryLabel];
  const cleanSku = input.sku.trim().toUpperCase();
  const cleanName = input.name.trim();
  const finishes: FinishName[] = ['Matte Black', 'Satin Brass', 'Brushed Nickel'];

  const product: HardwareProduct = {
    sku: cleanSku,
    name: cleanName,
    category: meta.category,
    categoryLabel: input.categoryLabel,
    subtitleTag: `${cleanSku} · ARCHITECTURAL GRADE`,
    badgeText: 'NEW SKU',
    description:
      input.description?.trim() ||
      `Precision-engineered ${input.categoryLabel.toLowerCase()} unit calibrated in matched PVD finishes for residential and commercial openings.`,
    image: meta.image,
    galleryImages: [
      { src: meta.image, alt: cleanName },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'Matched PVD finishes' },
    ],
    finishes,
    defaultFinish: 'Matte Black',
    quickSpec: meta.quickSpec,
    footerMeta: '5-Yr Warranty',
    sizes: ['Standard Spec', 'Heavy Duty'],
    unitRateInr: input.unitRateInr && input.unitRateInr > 0 ? input.unitRateInr : meta.rate,
    stockStatus: 'In Stock',
    showInCatalogueGrid: true,
    mechanicalSpecs: [
      { label: 'Base Material', value: '304 Stainless / Forged Brass' },
      { label: 'SKU Reference', value: cleanSku },
      { label: 'Category', value: input.categoryLabel },
      { label: 'Quality Standard', value: 'ANSI / ASTM B117 Tested' },
    ],
    durabilitySpecs: [
      { label: 'Coating Process', value: 'Vacuum PVD Electroplate' },
      { label: 'Salt-Spray Rating', value: '500 Hours (ASTM B117)' },
      { label: 'Warranty', value: '5-Year Mechanical Replacement' },
      { label: 'Dispatch Lead', value: '48 Hours Ready Stock' },
    ],
    cutoutNotes:
      'Standard architectural mounting template and stainless fasteners supplied inside each box.',
  };

  if (!isMysqlConfigured()) {
    const store = getMemoryStore();
    if (store.products.some((p) => p.sku.toUpperCase() === cleanSku)) {
      throw new Error('SKU_EXISTS');
    }
    store.products = [product, ...store.products];
    return product;
  }

  try {
    const pool = await ensureMysqlReady();
    await pool.execute(
      `INSERT INTO products (
        sku, name, category, category_label, subtitle_tag, badge_text,
        description, image, gallery_images_json, finishes_json, default_finish,
        quick_spec, footer_meta, sizes_json, unit_rate_inr, stock_status,
        show_in_catalogue_grid, mechanical_specs_json, durability_specs_json, cutout_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.sku,
        product.name,
        product.category,
        product.categoryLabel,
        product.subtitleTag,
        product.badgeText ?? null,
        product.description,
        product.image,
        JSON.stringify(product.galleryImages ?? []),
        JSON.stringify(product.finishes),
        product.defaultFinish,
        product.quickSpec,
        product.footerMeta,
        JSON.stringify(product.sizes),
        product.unitRateInr,
        product.stockStatus,
        product.showInCatalogueGrid ? 1 : 0,
        JSON.stringify(product.mechanicalSpecs),
        JSON.stringify(product.durabilitySpecs),
        product.cutoutNotes,
      ]
    );
    return product;
  } catch (error) {
    const errCode = (error as { code?: string })?.code;
    if (errCode === 'ER_DUP_ENTRY') {
      throw new Error('SKU_EXISTS');
    }
    console.error('MySQL createProduct error:', error);
    throw new Error('Failed to create product', { cause: error });
  }
}

export async function toggleProductStockStatus(sku: string): Promise<HardwareProduct | null> {
  const cleanSku = sku.trim().toUpperCase();
  if (!isMysqlConfigured()) {
    const store = getMemoryStore();
    const target = store.products.find((p) => p.sku.toUpperCase() === cleanSku);
    if (!target) return null;
    target.stockStatus = target.stockStatus === 'In Stock' ? 'Low Stock' : 'In Stock';
    return target;
  }

  try {
    const pool = await ensureMysqlReady();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT stock_status FROM products WHERE sku = ?',
      [cleanSku]
    );
    if (rows.length === 0) return null;
    const nextStatus: StockStatus =
      rows[0].stock_status === 'In Stock' ? 'Low Stock' : 'In Stock';
    await pool.execute('UPDATE products SET stock_status = ? WHERE sku = ?', [
      nextStatus,
      cleanSku,
    ]);
    const [updatedRows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT * FROM products WHERE sku = ?',
      [cleanSku]
    );
    return updatedRows[0] ? mapProductRow(updatedRows[0]) : null;
  } catch (error) {
    console.error('MySQL toggleProductStockStatus error:', error);
    throw new Error('Failed to update product stock', { cause: error });
  }
}

export async function deleteProductBySku(sku: string): Promise<boolean> {
  const cleanSku = sku.trim().toUpperCase();
  if (!isMysqlConfigured()) {
    const store = getMemoryStore();
    const prevLen = store.products.length;
    store.products = store.products.filter((p) => p.sku.toUpperCase() !== cleanSku);
    return store.products.length < prevLen;
  }

  try {
    const pool = await ensureMysqlReady();
    const [res] = await pool.execute<mysql.ResultSetHeader>(
      'DELETE FROM products WHERE sku = ?',
      [cleanSku]
    );
    return res.affectedRows > 0;
  } catch (error) {
    console.error('MySQL deleteProductBySku error:', error);
    throw new Error('Failed to delete product', { cause: error });
  }
}

export async function listQuotes(): Promise<QuoteRequestRecord[]> {
  if (!isMysqlConfigured()) {
    return getMemoryStore().quotes;
  }

  try {
    const pool = await ensureMysqlReady();
    const [quoteRows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT * FROM quotes ORDER BY created_at DESC, id DESC'
    );
    const [lineRows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT * FROM quote_line_items ORDER BY id ASC'
    );

    const linesByQuote = new Map<string, QuoteLineItem[]>();
    for (const row of lineRows) {
      const qid = String(row.quote_id);
      const list = linesByQuote.get(qid) ?? [];
      list.push({
        sku: String(row.sku),
        name: String(row.name),
        specLabel: String(row.spec_label),
        finish: String(row.finish),
        qty: Number(row.qty),
        unitRate: Number(row.unit_rate),
        image: String(row.image),
      });
      linesByQuote.set(qid, list);
    }

    return quoteRows.map((row) => ({
      id: String(row.id),
      customerName: String(row.customer_name),
      contactName: String(row.contact_name),
      contactInfo: String(row.contact_info),
      tier: row.tier as QuoteRequestRecord['tier'],
      tierDetail: String(row.tier_detail),
      gstin: row.gstin ? String(row.gstin) : undefined,
      deliveryTarget: String(row.delivery_target),
      deliveryEta: String(row.delivery_eta),
      summaryText: String(row.summary_text),
      status: row.status as QuoteStatus,
      notes: String(row.notes),
      createdAt: String(row.created_at),
      lineItems: linesByQuote.get(String(row.id)) ?? [],
    }));
  } catch (error) {
    console.error('MySQL listQuotes error:', error);
    throw new Error('Failed to load quotes', { cause: error });
  }
}

export async function createQuoteRequest(input: {
  customerName: string;
  contactInfo: string;
  requirement?: string;
  items?: { sku: string; name: string; finish: string; qty: number }[];
}): Promise<QuoteRequestRecord> {
  const allProducts = await listProducts();
  const idSuffix = crypto.randomInt(1000, 9999);
  const newId = `DH-${idSuffix}`;

  const rawItems = Array.isArray(input.items) ? input.items : [];
  const totalUnits = rawItems.reduce((sum, i) => sum + Math.max(1, i.qty), 0);

  const tier: QuoteRequestRecord['tier'] =
    rawItems.length === 0
      ? 'Contractor'
      : totalUnits >= 50
      ? 'B2B Dealer'
      : totalUnits >= 10
      ? 'Contractor'
      : 'Retail';

  const tierDetail =
    rawItems.length === 0
      ? 'Direct Quotation Desk Inquiry'
      : tier === 'B2B Dealer'
      ? 'B2B Dealer (50+ Units)'
      : tier === 'Contractor'
      ? 'Contractor Slab (10+ Units)'
      : 'Retail Homeowner Pack (1–9 Units)';

  const lineItems: QuoteLineItem[] =
    rawItems.length > 0
      ? rawItems.map((tray) => {
          const matched = allProducts.find((p) => p.sku === tray.sku);
          return {
            sku: tray.sku.slice(0, 64),
            name: tray.name.slice(0, 200),
            specLabel: `${tray.sku.slice(0, 64)} · ${matched?.sizes[0] ?? 'Standard Spec'}`,
            finish: tray.finish.slice(0, 80),
            qty: Math.max(1, Math.min(100000, Math.round(tray.qty))),
            unitRate: matched?.unitRateInr ?? 1450,
            image: matched?.image ?? BRAND_IMAGES.heroMortiseLock,
          };
        })
      : [
          {
            sku: 'DH-W180',
            name: 'Apex Window Stay W-180',
            specLabel: 'DH-W180 · 300mm Track',
            finish: 'Brushed Nickel',
            qty: 20,
            unitRate: 420,
            image: BRAND_IMAGES.prodWindowStay,
          },
        ];

  const summaryText =
    rawItems.length > 0
      ? rawItems
          .map(
            (i) =>
              `${Math.max(1, Math.round(i.qty))}x ${i.name} (${i.finish
                .split(' ')
                .map((w) => w[0] ?? '')
                .join('')})`
          )
          .join(', ')
      : input.requirement?.trim() || 'Custom Architectural Hardware Schedule';

  const newQuote: QuoteRequestRecord = {
    id: newId,
    customerName: input.customerName.trim().slice(0, 180),
    contactName: input.customerName.trim().slice(0, 180),
    contactInfo: input.contactInfo.trim().slice(0, 180),
    tier,
    tierDetail,
    deliveryTarget:
      rawItems.length > 0 ? 'India Pan-Region Dispatch' : 'Client Site Address Pending',
    deliveryEta:
      rawItems.length > 0 ? '48-Hour Carton Dispatch' : '4-Hour Quotation Turnaround',
    summaryText: summaryText.slice(0, 1000),
    status: 'Pending',
    notes:
      input.requirement?.trim().slice(0, 1000) ||
      'Submitted via Storefront Quote Tray.',
    lineItems,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  if (!isMysqlConfigured()) {
    const store = getMemoryStore();
    store.quotes = [newQuote, ...store.quotes];
    return newQuote;
  }

  try {
    const pool = await ensureMysqlReady();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute(
        `INSERT INTO quotes (
          id, customer_name, contact_name, contact_info, tier, tier_detail,
          gstin, delivery_target, delivery_eta, summary_text, status, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newQuote.id,
          newQuote.customerName,
          newQuote.contactName,
          newQuote.contactInfo,
          newQuote.tier,
          newQuote.tierDetail,
          newQuote.gstin ?? null,
          newQuote.deliveryTarget,
          newQuote.deliveryEta,
          newQuote.summaryText,
          newQuote.status,
          newQuote.notes,
          newQuote.createdAt,
        ]
      );
      for (const item of newQuote.lineItems) {
        await conn.execute(
          `INSERT INTO quote_line_items (
            quote_id, sku, name, spec_label, finish, qty, unit_rate, image
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            newQuote.id,
            item.sku,
            item.name,
            item.specLabel,
            item.finish,
            item.qty,
            item.unitRate,
            item.image,
          ]
        );
      }
      await conn.commit();
      return newQuote;
    } catch (txErr) {
      await conn.rollback();
      throw txErr;
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('MySQL createQuoteRequest error:', error);
    throw new Error('Failed to save quote request', { cause: error });
  }
}

export async function updateQuote(
  quoteId: string,
  updates: {
    status?: QuoteStatus;
    notes?: string;
    lineItems?: QuoteLineItem[];
  }
): Promise<QuoteRequestRecord | null> {
  const cleanId = quoteId.trim();

  if (!isMysqlConfigured()) {
    const store = getMemoryStore();
    const target = store.quotes.find((q) => q.id.toUpperCase() === cleanId.toUpperCase());
    if (!target) return null;
    if (updates.status) target.status = updates.status;
    if (typeof updates.notes === 'string') target.notes = updates.notes;
    if (Array.isArray(updates.lineItems)) target.lineItems = updates.lineItems;
    return target;
  }

  try {
    const pool = await ensureMysqlReady();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [existingRows] = await conn.execute<mysql.RowDataPacket[]>(
        'SELECT * FROM quotes WHERE id = ?',
        [cleanId]
      );
      if (existingRows.length === 0) {
        await conn.rollback();
        return null;
      }

      const nextStatus = updates.status ?? (existingRows[0].status as QuoteStatus);
      const nextNotes =
        typeof updates.notes === 'string'
          ? updates.notes.slice(0, 2000)
          : String(existingRows[0].notes);

      await conn.execute('UPDATE quotes SET status = ?, notes = ? WHERE id = ?', [
        nextStatus,
        nextNotes,
        cleanId,
      ]);

      if (Array.isArray(updates.lineItems)) {
        await conn.execute('DELETE FROM quote_line_items WHERE quote_id = ?', [cleanId]);
        for (const item of updates.lineItems) {
          await conn.execute(
            `INSERT INTO quote_line_items (
              quote_id, sku, name, spec_label, finish, qty, unit_rate, image
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              cleanId,
              item.sku.slice(0, 64),
              item.name.slice(0, 200),
              item.specLabel.slice(0, 180),
              item.finish.slice(0, 80),
              Math.max(1, Math.round(item.qty)),
              Math.max(1, Math.round(item.unitRate)),
              item.image,
            ]
          );
        }
      }

      await conn.commit();
    } catch (txErr) {
      await conn.rollback();
      throw txErr;
    } finally {
      conn.release();
    }

    const refreshed = await listQuotes();
    return refreshed.find((q) => q.id === cleanId) ?? null;
  } catch (error) {
    console.error('MySQL updateQuote error:', error);
    throw new Error('Failed to update quote', { cause: error });
  }
}

export async function listDealers(): Promise<DealerPartner[]> {
  if (!isMysqlConfigured()) {
    return getMemoryStore().dealers;
  }

  try {
    const pool = await ensureMysqlReady();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT * FROM dealers ORDER BY created_at DESC, id ASC'
    );
    return rows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      cityAndPhone: String(row.city_and_phone),
      tier: row.tier as DealerTier,
      monthlyCartons: String(row.monthly_cartons),
      status: row.status as DealerStatus,
    }));
  } catch (error) {
    console.error('MySQL listDealers error:', error);
    throw new Error('Failed to load dealers', { cause: error });
  }
}

export async function createDealer(input: {
  name: string;
  cityAndPhone: string;
  tier: DealerTier;
}): Promise<DealerPartner> {
  const dealer: DealerPartner = {
    id: `dlr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name: input.name.trim().slice(0, 180),
    cityAndPhone: input.cityAndPhone.trim().slice(0, 180),
    tier: input.tier,
    monthlyCartons: '0 cartons',
    status: 'Active',
  };

  if (!isMysqlConfigured()) {
    const store = getMemoryStore();
    store.dealers = [dealer, ...store.dealers];
    return dealer;
  }

  try {
    const pool = await ensureMysqlReady();
    await pool.execute(
      `INSERT INTO dealers (id, name, city_and_phone, tier, monthly_cartons, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        dealer.id,
        dealer.name,
        dealer.cityAndPhone,
        dealer.tier,
        dealer.monthlyCartons,
        dealer.status,
      ]
    );
    return dealer;
  } catch (error) {
    console.error('MySQL createDealer error:', error);
    throw new Error('Failed to register dealer', { cause: error });
  }
}

export async function approveDealerById(dealerId: string): Promise<DealerPartner | null> {
  const cleanId = dealerId.trim();
  if (!isMysqlConfigured()) {
    const store = getMemoryStore();
    const target = store.dealers.find((d) => d.id === cleanId);
    if (!target) return null;
    target.status = 'Active';
    if (target.monthlyCartons === 'New Applicant') {
      target.monthlyCartons = '12 cartons';
    }
    return target;
  }

  try {
    const pool = await ensureMysqlReady();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT * FROM dealers WHERE id = ?',
      [cleanId]
    );
    if (rows.length === 0) return null;
    const nextCartons =
      rows[0].monthly_cartons === 'New Applicant'
        ? '12 cartons'
        : String(rows[0].monthly_cartons);

    await pool.execute(
      'UPDATE dealers SET status = ?, monthly_cartons = ? WHERE id = ?',
      ['Active', nextCartons, cleanId]
    );

    return {
      id: cleanId,
      name: String(rows[0].name),
      cityAndPhone: String(rows[0].city_and_phone),
      tier: rows[0].tier as DealerTier,
      monthlyCartons: nextCartons,
      status: 'Active',
    };
  } catch (error) {
    console.error('MySQL approveDealerById error:', error);
    throw new Error('Failed to approve dealer', { cause: error });
  }
}

export async function countAdminUsers(): Promise<number> {
  if (!isMysqlConfigured()) {
    return getMemoryStore().adminUsers.length;
  }
  try {
    const pool = await ensureMysqlReady();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM admin_users'
    );
    return Number(rows[0]?.cnt ?? 0);
  } catch (error) {
    console.error('MySQL countAdminUsers error:', error);
    throw new Error('Failed to inspect admin status', { cause: error });
  }
}

export async function findAdminByEmail(email: string): Promise<AdminUserRecord | null> {
  const cleanEmail = email.trim().toLowerCase();
  if (!isMysqlConfigured()) {
    return (
      getMemoryStore().adminUsers.find((u) => u.email === cleanEmail) ?? null
    );
  }
  try {
    const pool = await ensureMysqlReady();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT id, email, name, password_hash, role FROM admin_users WHERE email = ? LIMIT 1',
      [cleanEmail]
    );
    if (rows.length === 0) return null;
    return {
      id: Number(rows[0].id),
      email: String(rows[0].email),
      name: String(rows[0].name),
      passwordHash: String(rows[0].password_hash),
      role: String(rows[0].role),
    };
  } catch (error) {
    console.error('MySQL findAdminByEmail error:', error);
    throw new Error('Failed to verify admin account', { cause: error });
  }
}

export async function createFirstAdminUser(input: {
  email: string;
  name: string;
  passwordHash: string;
}): Promise<AdminUserRecord> {
  const cleanEmail = input.email.trim().toLowerCase().slice(0, 190);
  const cleanName = input.name.trim().slice(0, 150);

  if (!isMysqlConfigured()) {
    const store = getMemoryStore();
    if (store.adminUsers.length > 0) {
      throw new Error('ADMIN_ALREADY_CLAIMED');
    }
    const record: AdminUserRecord = {
      id: 1,
      email: cleanEmail,
      name: cleanName,
      passwordHash: input.passwordHash,
      role: 'admin',
    };
    store.adminUsers.push(record);
    return record;
  }

  try {
    const pool = await ensureMysqlReady();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute<mysql.RowDataPacket[]>(
        'SELECT COUNT(*) AS cnt FROM admin_users FOR UPDATE'
      );
      if (Number(rows[0]?.cnt ?? 0) > 0) {
        await conn.rollback();
        throw new Error('ADMIN_ALREADY_CLAIMED');
      }
      const [res] = await conn.execute<mysql.ResultSetHeader>(
        'INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)',
        [cleanEmail, cleanName, input.passwordHash, 'admin']
      );
      await conn.commit();
      return {
        id: res.insertId,
        email: cleanEmail,
        name: cleanName,
        passwordHash: input.passwordHash,
        role: 'admin',
      };
    } catch (txErr) {
      await conn.rollback();
      throw txErr;
    } finally {
      conn.release();
    }
  } catch (error) {
    if (error instanceof Error && error.message === 'ADMIN_ALREADY_CLAIMED') {
      throw error;
    }
    console.error('MySQL createFirstAdminUser error:', error);
    throw new Error('Failed to register admin account', { cause: error });
  }
}
