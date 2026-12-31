CREATE TABLE equipment_requests (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_code VARCHAR(50) NOT NULL,
    requested_by UUID NOT NULL
        REFERENCES users(id)
        ON DELETE RESTRICT,
    category_id UUID NOT NULL
        REFERENCES asset_categories(id)
        ON DELETE RESTRICT,
    replacement_asset_id UUID
        REFERENCES assets(id)
        ON DELETE RESTRICT,

    request_type VARCHAR(30) NOT NULL,
    title VARCHAR(160) NOT NULL,
    description TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    reviewed_by UUID
        REFERENCES users(id)
        ON DELETE RESTRICT,

    reviewed_at TIMESTAMPTZ,
    review_notes TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),


    CONSTRAINT chk_equipment_requests_code_not_empty
        CHECK (BTRIM(request_code) <> ''),

    CONSTRAINT chk_equipment_requests_title_not_empty
        CHECK (BTRIM(title) <> ''),

    CONSTRAINT chk_equipment_requests_description_not_empty
        CHECK (BTRIM(description) <> ''),

    CONSTRAINT chk_equipment_requests_type
        CHECK (
            request_type IN (
                'NEW_EQUIPMENT',
                'REPLACEMENT',
                'ACCESSORY'
            )
        ),

    CONSTRAINT chk_equipment_requests_status
        CHECK (
            status IN (
                'PENDING',
                'APPROVED',
                'REJECTED',
                'CANCELLED',
                'FULFILLED'
            )
        ),

    CONSTRAINT chk_equipment_requests_quantity
        CHECK (quantity > 0),

    CONSTRAINT chk_equipment_requests_replacement
        CHECK (
            (
                request_type = 'REPLACEMENT'
                AND replacement_asset_id IS NOT NULL
                AND quantity = 1
            )
            OR
            (
                request_type <> 'REPLACEMENT'
                AND replacement_asset_id IS NULL
            )
        ),

    CONSTRAINT chk_equipment_requests_review
        CHECK (
            (
                status IN ('PENDING', 'CANCELLED')
                AND reviewed_by IS NULL
                AND reviewed_at IS NULL
                AND review_notes IS NULL
            )
            OR
            (
                status IN (
                    'APPROVED',
                    'REJECTED',
                    'FULFILLED'
                )
                AND reviewed_by IS NOT NULL
                AND reviewed_at IS NOT NULL
            )
        ),

    CONSTRAINT chk_equipment_requests_rejection_notes
        CHECK (
            status <> 'REJECTED'
            OR (
                review_notes IS NOT NULL
                AND BTRIM(review_notes) <> ''
            )
        ),

    CONSTRAINT chk_equipment_requests_review_date
        CHECK (
            reviewed_at IS NULL
            OR reviewed_at >= created_at
        )
);


CREATE UNIQUE INDEX idx_equipment_requests_code_lower
ON equipment_requests (LOWER(BTRIM(request_code)));

CREATE INDEX idx_equipment_requests_requested_by
ON equipment_requests (requested_by);

CREATE INDEX idx_equipment_requests_category_id
ON equipment_requests (category_id);

CREATE INDEX idx_equipment_requests_replacement_asset_id
ON equipment_requests (replacement_asset_id);

CREATE INDEX idx_equipment_requests_status
ON equipment_requests (status);

CREATE INDEX idx_equipment_requests_reviewed_by
ON equipment_requests (reviewed_by); 

CREATE INDEX idx_equipment_requests_created_at
ON equipment_requests (created_at DESC);