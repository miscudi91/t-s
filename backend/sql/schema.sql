CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  parent_id INTEGER REFERENCES categories(id),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  brand VARCHAR(255),
  model VARCHAR(255),
  category_id INTEGER NOT NULL REFERENCES categories(id),
  specs JSONB,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE shops (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'active'
);

CREATE TABLE offers (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  shop_id INTEGER NOT NULL REFERENCES shops(id),
  price NUMERIC(12,2) NOT NULL,
  in_stock BOOLEAN DEFAULT TRUE,
  url TEXT,
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE users_admin (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE pending_products (
  id SERIAL PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id),
  title VARCHAR(500) NOT NULL,
  brand VARCHAR(255),
  model VARCHAR(255),
  raw_data JSONB,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_offers_product ON offers(product_id);
CREATE INDEX idx_offers_shop ON offers(shop_id);
CREATE INDEX specs_idx ON products USING gin(specs);
