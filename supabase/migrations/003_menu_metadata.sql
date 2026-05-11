-- petaarti — Migration 003: Menu Metadata Table
-- Stores synced Petpooja menu items with custom AI/dietary tags

CREATE TYPE stock_status AS ENUM ('in_stock', 'low_stock', 'out_of_stock');
CREATE TYPE margin_tier AS ENUM ('low', 'medium', 'high');

CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    petpooja_item_id TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Uncategorized',
    price DECIMAL(10, 2) NOT NULL CHECK (price > 0),
    ingredients TEXT[] DEFAULT '{}',
    allergens TEXT[] DEFAULT '{}',
    taste_tags TEXT[] DEFAULT '{}',
    mood_tags TEXT[] DEFAULT '{}',
    margin_tier margin_tier DEFAULT 'medium',
    stock_status stock_status DEFAULT 'in_stock',
    expiry_proximity INT,  -- Days until expiry for perishables
    image_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    last_synced_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Ensure unique Petpooja items per merchant
    UNIQUE(merchant_id, petpooja_item_id)
);

-- Indexes for common queries
CREATE INDEX idx_menu_merchant ON menu_items(merchant_id);
CREATE INDEX idx_menu_category ON menu_items(merchant_id, category);
CREATE INDEX idx_menu_stock ON menu_items(merchant_id, stock_status);
CREATE INDEX idx_menu_active ON menu_items(merchant_id, is_active);
CREATE INDEX idx_menu_allergens ON menu_items USING GIN(allergens);
CREATE INDEX idx_menu_taste_tags ON menu_items USING GIN(taste_tags);
CREATE INDEX idx_menu_mood_tags ON menu_items USING GIN(mood_tags);

CREATE TRIGGER menu_items_updated_at
    BEFORE UPDATE ON menu_items
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();
