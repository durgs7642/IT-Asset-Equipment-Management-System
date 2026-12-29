CREATE TABLE assets (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    asset_code VARCHAR(50) NOT NULL,

    serial_number VARCHAR(150) NOT NULL,

    category_id UUID NOT NULL
        REFERENCES asset_categories(id)
        ON DELETE RESTRICT,

    name VARCHAR(160) NOT NULL,

    brand VARCHAR(100),

    model VARCHAR(150),

    description TEXT,

    purchase_date DATE NOT NULL,

    warranty_expiry_date DATE,

    condition VARCHAR(30) NOT NULL DEFAULT 'NEW',

    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',

    created_by UUID
        REFERENCES users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),


    CONSTRAINT chk_assets_code_not_empty
        CHECK (BTRIM(asset_code) <> ''),

    CONSTRAINT chk_assets_serial_number_not_empty
        CHECK (BTRIM(serial_number) <> ''),

    CONSTRAINT chk_assets_name_not_empty
        CHECK (BTRIM(name) <> ''),


    CONSTRAINT chk_assets_condition
        CHECK (
            condition IN (
                'NEW',
                'GOOD',
                'FAIR',
                'POOR',
                'DAMAGED'
            )
        ),

    CONSTRAINT chk_assets_status
        CHECK (
            status IN (
                'AVAILABLE',
                'ALLOCATED',
                'UNDER_MAINTENANCE',
                'RETIRED'
            )
        ),

    CONSTRAINT chk_assets_warranty_date
        CHECK (
            warranty_expiry_date IS NULL
            OR warranty_expiry_date >= purchase_date
        )
);


CREATE UNIQUE INDEX idx_assets_asset_code_lower
ON assets (LOWER(BTRIM(asset_code)));


CREATE UNIQUE INDEX idx_assets_serial_number_lower
ON assets (LOWER(BTRIM(serial_number)));


CREATE INDEX idx_assets_category_id
ON assets (category_id);


CREATE INDEX idx_assets_status
ON assets (status);


CREATE INDEX idx_assets_warranty_expiry_date
ON assets (warranty_expiry_date);


CREATE INDEX idx_assets_created_by
ON assets (created_by);