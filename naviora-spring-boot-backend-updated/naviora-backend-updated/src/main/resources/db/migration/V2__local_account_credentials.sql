ALTER TABLE app_users ADD COLUMN email VARCHAR(320);
ALTER TABLE app_users ADD COLUMN full_name VARCHAR(120);
ALTER TABLE app_users ADD COLUMN password_hash VARCHAR(100);
CREATE UNIQUE INDEX app_users_email_unique_idx ON app_users(email);
