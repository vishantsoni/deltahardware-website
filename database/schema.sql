-- DELTAHARDWARE MySQL Schema
-- Target database: u112548570_delta_website (srv1495.hstgr.io)

CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  slug VARCHAR(80) NOT NULL PRIMARY KEY,
  label VARCHAR(120) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS dealers (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  city_and_phone VARCHAR(180) NOT NULL,
  tier ENUM('Platinum', 'Contractor') NOT NULL DEFAULT 'Platinum',
  monthly_cartons VARCHAR(60) NOT NULL DEFAULT '0 cartons',
  status ENUM('Active', 'Pending') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
