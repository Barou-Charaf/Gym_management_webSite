-- Create Admin User SQL Script
-- This script creates an admin user with email: cber808@gmail.com and password: admin123

-- First, let's check if the user table exists and see its structure
DESCRIBE user;

-- Insert admin user into the user table
INSERT INTO user (first_name, last_name, email, password, phone_number, hidden_admin) 
VALUES ('Admin', 'User', 'cber808@gmail.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', NULL, 1);

-- If the above doesn't work, try inserting into admin table directly
-- INSERT INTO admin (id, first_name, last_name, email, password, phone_number, hidden_admin) 
-- VALUES (1, 'Admin', 'User', 'cber808@gmail.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', NULL, 1);

-- Verify the admin was created
SELECT * FROM user WHERE email = 'cber808@gmail.com';
