
INSERT INTO roles (code, name, description)
VALUES
    ('ADMIN', 'Administrator', 'Full system access'),
    ('IT_MANAGER', 'IT Manager', 'Manages assets and approvals'),
    ('IT_SUPPORT', 'IT Support Staff', 'Handles IT support operations'),
    ('EMPLOYEE', 'Employee', 'Requests and views assigned assets')
ON CONFLICT (code) DO NOTHING;

