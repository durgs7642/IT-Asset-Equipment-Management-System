

INSERT INTO permissions (code, description)
VALUES
    ('asset_read', 'View assets'),
    ('asset_create', 'Create assets'),
    ('asset_update', 'Update assets'),
    ('asset_delete', 'Delete or retire assets'),

    ('assignment_read', 'View assignments'),
    ('assignment_create', 'Create assignments'),
    ('assignment_manage', 'Manage assignments'),
    ('assignment_handover', 'Confirm handovers'),
    ('assignment_return', 'Process asset returns'),

    ('request_read', 'View equipment requests'),
    ('request_create', 'Create equipment requests'),
    ('request_approve', 'Approve or reject requests'),

    ('maintenance_read', 'View maintenance records'),
    ('maintenance_create', 'Report maintenance issues'),
    ('maintenance_update', 'Update maintenance records'),
    ('maintenance_assign', 'Assign technicians'),

    ('employee_read', 'View employees'),
    ('employee_manage', 'Manage employees'),

    ('report_read', 'View reports'),
    ('report_export', 'Export reports'),

    ('settings_manage', 'Manage system settings')
    
ON CONFLICT (code) DO NOTHING;