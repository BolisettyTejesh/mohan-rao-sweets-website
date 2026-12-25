-- Mohan Rao Sweets – Phase 2 PostgreSQL Schema (Neon / Postgres compatible)

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT,
  is_placeholder BOOLEAN NOT NULL DEFAULT FALSE,
  price_per_kg NUMERIC(10, 2),
  price_250g NUMERIC(10, 2),
  original_price_250g NUMERIC(10, 2),
  price_500g NUMERIC(10, 2),
  original_price_500g NUMERIC(10, 2),
  price_1kg NUMERIC(10, 2),
  original_price_1kg NUMERIC(10, 2),
  is_price_configured BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  product_type TEXT NOT NULL DEFAULT 'normal' CHECK (product_type IN ('normal', 'box', 'packet')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_options (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  option_name TEXT NOT NULL,
  description TEXT,
  original_price NUMERIC(10, 2),
  selling_price NUMERIC(10, 2),
  discount_active BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_options_product_id ON product_options(product_id);

CREATE TABLE IF NOT EXISTS pickup_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  open_time TEXT NOT NULL DEFAULT '08:00',
  close_time TEXT NOT NULL DEFAULT '22:30',
  slot_interval_minutes INTEGER NOT NULL DEFAULT 30,
  prep_time_minutes INTEGER NOT NULL DEFAULT 60,
  max_orders_per_slot INTEGER NOT NULL DEFAULT 20,
  blocked_dates JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payment_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  upi_id TEXT NOT NULL DEFAULT '',
  upi_qr_url TEXT NOT NULL DEFAULT '',
  payment_instructions TEXT NOT NULL DEFAULT '',
  discount_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  gst_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  gateway_provider TEXT NOT NULL DEFAULT 'none',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE SEQUENCE IF NOT EXISTS order_seq START 1;

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_id TEXT UNIQUE NOT NULL,
  invoice_number TEXT UNIQUE NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  customer_access_token TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  town_village TEXT NOT NULL,
  primary_phone TEXT NOT NULL,
  alternate_phone TEXT,
  requested_pickup_date TEXT NOT NULL,
  requested_pickup_time TEXT NOT NULL,
  order_notes TEXT,
  pickup_confirmed_by_customer BOOLEAN NOT NULL DEFAULT FALSE,
  price_status TEXT NOT NULL,
  order_status TEXT NOT NULL,
  payment_status TEXT NOT NULL,
  subtotal NUMERIC(10, 2),
  discount_amount NUMERIC(10, 2),
  gst_amount NUMERIC(10, 2),
  final_total NUMERIC(10, 2),
  upi_reference TEXT,
  completed_at TIMESTAMPTZ,
  delete_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  product_type TEXT NOT NULL DEFAULT 'normal',
  selected_option TEXT,
  option_description TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  quantity_grams INTEGER NOT NULL CHECK (quantity_grams > 0),
  quantity_kg NUMERIC(10, 3) NOT NULL,
  unit_price_per_kg NUMERIC(10, 2),
  original_unit_price NUMERIC(10, 2),
  discount_amount NUMERIC(10, 2),
  is_price_configured BOOLEAN NOT NULL DEFAULT FALSE,
  line_total NUMERIC(10, 2)
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_completed_at ON orders(completed_at) WHERE completed_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

CREATE TABLE IF NOT EXISTS admin_auth (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  password_hash TEXT NOT NULL,
  token_version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  jti TEXT PRIMARY KEY,
  token_version INTEGER NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
