-- petaarti — Migration 004: Orders Table
-- Tracks orders with dietary alert injection metadata

CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'served', 'cancelled');

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    table_number INT,
    items JSONB[] DEFAULT '{}',
    dietary_alerts TEXT[] DEFAULT '{}',
    petpooja_order_id TEXT,
    status order_status DEFAULT 'pending',
    total DECIMAL(10, 2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_merchant ON orders(merchant_id);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(merchant_id, status);
CREATE INDEX idx_orders_table ON orders(merchant_id, table_number);

CREATE TRIGGER orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();
