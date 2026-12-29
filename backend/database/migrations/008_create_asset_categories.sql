CREATE TABLE asset_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_asset_categories_name_not_empty 
        CHECK (BTRIM(name) <> '')
);

CREATE UNIQUE INDEX idx_asset_categories_name_lower 
 ON asset_categories (LOWER(BTRIM(name)));