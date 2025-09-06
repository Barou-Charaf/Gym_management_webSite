-- Verify the current bio column structure
DESCRIBE user;

-- Update the bio column to support 1000 characters (if needed)
ALTER TABLE user MODIFY COLUMN bio VARCHAR(1000);

-- Verify the update
DESCRIBE user;

