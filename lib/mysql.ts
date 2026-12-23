import mysql from 'mysql2/promise';
import {
  BRAND_IMAGES,
  DEFAULT_CONTACT_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_DEALERS,
  INITIAL_PRODUCTS,
  INITIAL_QUOTES,
} from '@/lib/hardware-data';

declare global {
  var __deltaMysqlPool: mysql.Pool | undefined;
  var __deltaMysqlInitialized: Promise<void> | undefined;
}

export function isMysqlConfigured(): boolean {
  return Boolean(process.env.MYSQL_PASSWORD && process.env.MYSQL_PASSWORD.trim().length > 0);
}

export function getMysqlPool(): mysql.Pool {
  if (!globalThis.__deltaMysqlPool) {
    globalThis.__deltaMysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST || 'srv1495.hstgr.io',
      port: Number(process.env.MYSQL_PORT || '3306'),
      database: process.env.MYSQL_DATABASE || 'u112548570_delta_website',
      user: process.env.MYSQL_USER || 'u112548570_vishant',
      password: process.env.MYSQL_PASSWORD,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      connectTimeout: 8000,
    });
  }
  return globalThis.__deltaMysqlPool;
}

async function safeAlter(pool: mysql.Pool, sql: string): Promise<void> {
  try {
    await pool.execute(sql);
  } catch (err) {
    const code = (err as { errno?: number; code?: string })?.errno;
    // 1060 = Duplicate column name; ignore idempotent schema migrations
    if (code !== 1060) {
      console.warn('MySQL schema migration notice:', (err as Error)?.message);
    }
  }
}

async function runSchemaAndSeed(pool: mysql.Pool): Promise<void> {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(190) NOT NULL UNIQUE,
      name VARCHAR(150) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(40) NOT NULL DEFAULT 'admin',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS categories (
      slug VARCHAR(80) NOT NULL PRIMARY KEY,
      label VARCHAR(120) NOT NULL UNIQUE,
      description VARCHAR(255) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS products (
      sku VARCHAR(64) NOT NULL PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      category VARCHAR(80) NOT NULL,
      category_label VARCHAR(120) NOT NULL,
      subtitle_tag VARCHAR(160) NOT NULL,
      badge_text VARCHAR(60) NULL,
      description TEXT NOT NULL,
      image MEDIUMTEXT NOT NULL,
      gallery_images_json JSON NULL,
      finishes_json JSON NOT NULL,
      default_finish VARCHAR(60) NOT NULL,
      attributes_json JSON NULL,
      quick_spec VARCHAR(255) NOT NULL,
      footer_meta VARCHAR(100) NOT NULL,
      sizes_json JSON NOT NULL,
      unit_rate_inr INT NOT NULL DEFAULT 1000,
      stock_status ENUM('In Stock', 'Low Stock') NOT NULL DEFAULT 'In Stock',
      show_in_catalogue_grid TINYINT(1) NOT NULL DEFAULT 1,
      mechanical_specs_json JSON NOT NULL,
      durability_specs_json JSON NOT NULL,
      cutout_notes TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS quotes (
      id VARCHAR(40) NOT NULL PRIMARY KEY,
      customer_name VARCHAR(180) NOT NULL,
      contact_name VARCHAR(180) NOT NULL,
      contact_info VARCHAR(180) NOT NULL,
      tier ENUM('B2B Dealer', 'Contractor', 'Retail') NOT NULL DEFAULT 'Retail',
      tier_detail VARCHAR(160) NOT NULL,
      gstin VARCHAR(40) NULL,
      delivery_target VARCHAR(180) NOT NULL,
      delivery_eta VARCHAR(140) NOT NULL,
      summary_text TEXT NOT NULL,
      status ENUM('Pending', 'Quoted', 'Dispatched') NOT NULL DEFAULT 'Pending',
      notes TEXT NOT NULL,
      currency VARCHAR(10) NOT NULL DEFAULT 'INR',
      exchange_rate DECIMAL(12,4) NOT NULL DEFAULT 1.0000,
      tax_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00,
      created_at VARCHAR(32) NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS quote_line_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      quote_id VARCHAR(40) NOT NULL,
      sku VARCHAR(64) NOT NULL,
      name VARCHAR(200) NOT NULL,
      spec_label VARCHAR(180) NOT NULL,
      finish VARCHAR(80) NOT NULL,
      qty INT NOT NULL DEFAULT 1,
      unit_rate INT NOT NULL DEFAULT 1000,
      image MEDIUMTEXT NOT NULL,
      CONSTRAINT fk_quote_line_items_quote
        FOREIGN KEY (quote_id) REFERENCES quotes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS dealers (
      id VARCHAR(64) NOT NULL PRIMARY KEY,
      name VARCHAR(180) NOT NULL,
      city_and_phone VARCHAR(180) NOT NULL,
      tier ENUM('Platinum', 'Contractor') NOT NULL DEFAULT 'Platinum',
      monthly_cartons VARCHAR(60) NOT NULL DEFAULT '0 cartons',
      status ENUM('Active', 'Pending') NOT NULL DEFAULT 'Active',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS site_settings (
      setting_key VARCHAR(64) NOT NULL PRIMARY KEY,
      email VARCHAR(190) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // Idempotent upgrades for existing databases created before categories / variants / currency
  await safeAlter(pool, 'ALTER TABLE products MODIFY COLUMN category VARCHAR(80) NOT NULL');
  await safeAlter(pool, 'ALTER TABLE products MODIFY COLUMN category_label VARCHAR(120) NOT NULL');
  await safeAlter(pool, 'ALTER TABLE products MODIFY COLUMN image MEDIUMTEXT NOT NULL');
  await safeAlter(pool, 'ALTER TABLE products ADD COLUMN attributes_json JSON NULL');
  await safeAlter(pool, 'ALTER TABLE quote_line_items MODIFY COLUMN image MEDIUMTEXT NOT NULL');
  await safeAlter(pool, "ALTER TABLE quotes ADD COLUMN currency VARCHAR(10) NOT NULL DEFAULT 'INR'");
  await safeAlter(pool, 'ALTER TABLE quotes ADD COLUMN exchange_rate DECIMAL(12,4) NOT NULL DEFAULT 1.0000');
  await safeAlter(pool, 'ALTER TABLE quotes ADD COLUMN tax_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00');

  // Seed initial categories if empty
  const [catRows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM categories'
  );
  if (Number(catRows[0]?.cnt ?? 0) === 0) {
    for (const cat of INITIAL_CATEGORIES) {
      await pool.execute(
        'INSERT IGNORE INTO categories (slug, label, description) VALUES (?, ?, ?)',
        [cat.slug, cat.label, cat.description ?? null]
      );
    }
  }

  // Seed initial products if empty, or repair expired remote Stitch image URLs
  const [prodRows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM products'
  );
  if (Number(prodRows[0]?.cnt ?? 0) === 0) {
    for (const prod of INITIAL_PRODUCTS) {
      await pool.execute(
        `INSERT INTO products (
          sku, name, category, category_label, subtitle_tag, badge_text,
          description, image, gallery_images_json, finishes_json, default_finish,
          attributes_json, quick_spec, footer_meta, sizes_json, unit_rate_inr, stock_status,
          show_in_catalogue_grid, mechanical_specs_json, durability_specs_json, cutout_notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          prod.sku,
          prod.name,
          prod.category,
          prod.categoryLabel,
          prod.subtitleTag,
          prod.badgeText ?? null,
          prod.description,
          prod.image,
          JSON.stringify(prod.galleryImages ?? []),
          JSON.stringify(prod.finishes),
          prod.defaultFinish,
          JSON.stringify(prod.attributes ?? []),
          prod.quickSpec,
          prod.footerMeta,
          JSON.stringify(prod.sizes),
          prod.unitRateInr,
          prod.stockStatus,
          prod.showInCatalogueGrid ? 1 : 0,
          JSON.stringify(prod.mechanicalSpecs),
          JSON.stringify(prod.durabilitySpecs),
          prod.cutoutNotes,
        ]
      );
    }
  } else {
    // Migrate any expired lh3.googleusercontent.com/aida/ image URLs to permanent local assets
    for (const prod of INITIAL_PRODUCTS) {
      await pool.execute(
        `UPDATE products
         SET image = ?, gallery_images_json = ?, attributes_json = COALESCE(attributes_json, ?)
         WHERE sku = ? AND image LIKE 'https://lh3.googleusercontent.com/%'`,
        [
          prod.image,
          JSON.stringify(prod.galleryImages ?? []),
          JSON.stringify(prod.attributes ?? []),
          prod.sku,
        ]
      );
    }
    await pool.execute(
      `UPDATE quote_line_items
       SET image = ?
       WHERE image LIKE 'https://lh3.googleusercontent.com/%'`,
      [BRAND_IMAGES.heroMortiseLock]
    );
  }

  const [quoteRows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM quotes'
  );
  if (Number(quoteRows[0]?.cnt ?? 0) === 0) {
    for (const q of INITIAL_QUOTES) {
      await pool.execute(
        `INSERT INTO quotes (
          id, customer_name, contact_name, contact_info, tier, tier_detail,
          gstin, delivery_target, delivery_eta, summary_text, status, notes,
          currency, exchange_rate, tax_rate, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          q.id,
          q.customerName,
          q.contactName,
          q.contactInfo,
          q.tier,
          q.tierDetail,
          q.gstin ?? null,
          q.deliveryTarget,
          q.deliveryEta,
          q.summaryText,
          q.status,
          q.notes,
          q.currency,
          q.exchangeRate,
          q.taxRate,
          q.createdAt,
        ]
      );
      for (const item of q.lineItems) {
        await pool.execute(
          `INSERT INTO quote_line_items (
            quote_id, sku, name, spec_label, finish, qty, unit_rate, image
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            q.id,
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
    }
  }

  const [dealerRows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM dealers'
  );
  if (Number(dealerRows[0]?.cnt ?? 0) === 0) {
    for (const d of INITIAL_DEALERS) {
      await pool.execute(
        `INSERT INTO dealers (id, name, city_and_phone, tier, monthly_cartons, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [d.id, d.name, d.cityAndPhone, d.tier, d.monthlyCartons, d.status]
      );
    }
  }

  await pool.execute(
    `INSERT IGNORE INTO site_settings (setting_key, email, phone)
     VALUES ('contact', ?, ?)`,
    [DEFAULT_CONTACT_SETTINGS.email, DEFAULT_CONTACT_SETTINGS.phone]
  );
}

export async function ensureMysqlReady(): Promise<mysql.Pool> {
  const pool = getMysqlPool();
  if (!globalThis.__deltaMysqlInitialized) {
    globalThis.__deltaMysqlInitialized = runSchemaAndSeed(pool).catch((err) => {
      globalThis.__deltaMysqlInitialized = undefined;
      throw err;
    });
  }
  await globalThis.__deltaMysqlInitialized;
  return pool;
}
