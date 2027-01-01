CREATE TABLE asset_assignments (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_code VARCHAR(50) NOT NULL,

    asset_id UUID NOT NULL
        REFERENCES assets(id)
        ON DELETE RESTRICT,

    assigned_to UUID NOT NULL
        REFERENCES users(id)
        ON DELETE RESTRICT,

    assigned_by UUID NOT NULL
        REFERENCES users(id)
        ON DELETE RESTRICT,



    equipment_request_id UUID
        REFERENCES equipment_requests(id)
        ON DELETE RESTRICT,


    status VARCHAR(30) NOT NULL
        DEFAULT 'PENDING_HANDOVER',

    assigned_at TIMESTAMPTZ NOT NULL
        DEFAULT NOW(),

    allocation_notes TEXT,


    handed_over_by UUID
        REFERENCES users(id)
        ON DELETE RESTRICT,

    handed_over_at TIMESTAMPTZ,

    handover_notes TEXT,


    cancelled_by UUID
        REFERENCES users(id)
        ON DELETE RESTRICT,

    cancelled_at TIMESTAMPTZ,

    cancellation_reason TEXT,


    returned_by UUID
        REFERENCES users(id)
        ON DELETE RESTRICT,

    returned_at TIMESTAMPTZ,

    return_notes TEXT,


    created_at TIMESTAMPTZ NOT NULL
        DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL
        DEFAULT NOW(),

    CONSTRAINT chk_asset_assignments_code_not_empty
        CHECK (BTRIM(assignment_code) <> ''),

    CONSTRAINT chk_asset_assignments_status
        CHECK (
            status IN (
                'PENDING_HANDOVER',
                'ACTIVE',
                'RETURNED',
                'CANCELLED'
            )
        ),


   

    CONSTRAINT chk_asset_assignments_handover
        CHECK (
            (
                status IN (
                    'PENDING_HANDOVER',
                    'CANCELLED'
                )
                AND handed_over_by IS NULL
                AND handed_over_at IS NULL
                AND handover_notes IS NULL
            )
            OR
            (
                status IN ('ACTIVE', 'RETURNED')
                AND handed_over_by IS NOT NULL
                AND handed_over_at IS NOT NULL
                AND handed_over_at >= assigned_at
            )
        ),


    CONSTRAINT chk_asset_assignments_cancellation
        CHECK (
            (
                status = 'CANCELLED'
                AND cancelled_by IS NOT NULL
                AND cancelled_at IS NOT NULL
                AND cancelled_at >= assigned_at
                AND cancellation_reason IS NOT NULL
                AND BTRIM(cancellation_reason) <> ''
            )
            OR
            (
                status <> 'CANCELLED'
                AND cancelled_by IS NULL
                AND cancelled_at IS NULL
                AND cancellation_reason IS NULL
            )
        ),



    CONSTRAINT chk_asset_assignments_return
        CHECK (
            (
                status = 'RETURNED'
                AND returned_by IS NOT NULL
                AND returned_at IS NOT NULL
                AND handed_over_at IS NOT NULL
                AND returned_at >= handed_over_at
            )
            OR
            (
                status <> 'RETURNED'
                AND returned_by IS NULL
                AND returned_at IS NULL
                AND return_notes IS NULL
            )
        )

);


CREATE UNIQUE INDEX idx_asset_assignments_code_lower
    ON asset_assignments (
        LOWER(BTRIM(assignment_code))
    );



CREATE UNIQUE INDEX idx_asset_assignments_open_asset
    ON asset_assignments (asset_id)
    WHERE status IN (
        'PENDING_HANDOVER',
        'ACTIVE'
    );


CREATE INDEX idx_asset_assignments_asset_id
    ON asset_assignments (asset_id);


CREATE INDEX idx_asset_assignments_assigned_to
    ON asset_assignments (assigned_to);


CREATE INDEX idx_asset_assignments_assigned_by
    ON asset_assignments (assigned_by);

CREATE INDEX idx_asset_assignments_request_id
    ON asset_assignments (equipment_request_id)
    WHERE equipment_request_id IS NOT NULL;

CREATE INDEX idx_asset_assignments_status
    ON asset_assignments (status);

CREATE INDEX idx_asset_assignments_assigned_at
    ON asset_assignments (assigned_at DESC);