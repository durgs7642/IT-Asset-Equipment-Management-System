

-- Admin gets every permission
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'ADMIN'
ON CONFLICT DO NOTHING;


-- IT Manager
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'IT_MANAGER'
AND p.code IN (
    'asset_read',
    'asset_create',
    'asset_update',
    'assignment_read',
    'assignment_create',
    'assignment_manage',
    'request_read',
    'request_approve',
    'maintenance_read',
    'maintenance_assign',
    'maintenance_update',
    'employee_read',
    'report_read',
    'report_export'
)
ON CONFLICT DO NOTHING;


-- IT Support
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'IT_SUPPORT'
AND p.code IN (
    'asset_read',
    'asset_update',
    'assignment_read',
    'assignment_handover',
    'assignment_return',
    'request_read',
    'maintenance_read',
    'maintenance_create',
    'maintenance_update',
    'maintenance_assign',
    'employee_read'
)
ON CONFLICT DO NOTHING;


-- Employee
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'EMPLOYEE'
AND p.code IN (
    'assignment_read',
    'request_read',
    'request_create',
    'maintenance_read',
    'maintenance_create'
)
ON CONFLICT DO NOTHING;