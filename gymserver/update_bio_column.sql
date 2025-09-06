-- Update the bio column to support 1000 characters
ALTER TABLE user MODIFY COLUMN bio VARCHAR(1000);

