-- Create order management tables

-- Buyers table
CREATE TABLE IF NOT EXISTS buyers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    location VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_buyer_email (email),
    UNIQUE KEY uk_buyer_phone (phone_number)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    buyer_id BIGINT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (buyer_id) REFERENCES buyers(id) ON DELETE CASCADE
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_buyers_phone_number ON buyers(phone_number);

-- Insert sample data for testing
INSERT INTO buyers (first_name, last_name, phone_number, email, location) VALUES
('John', 'Doe', '+1234567890', 'john.doe@example.com', '123 Main St, City, State'),
('Jane', 'Smith', '+0987654321', 'jane.smith@example.com', '456 Oak Ave, Town, State')
ON DUPLICATE KEY UPDATE first_name = VALUES(first_name);

-- Insert sample orders
INSERT INTO orders (buyer_id, total_amount, status) VALUES
(1, 299.99, 'PENDING'),
(2, 149.50, 'CONFIRMED')
ON DUPLICATE KEY UPDATE total_amount = VALUES(total_amount);

-- Insert sample order items
INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
(1, 1, 2, 149.99),
(1, 2, 1, 99.99),
(2, 3, 1, 149.50)
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);
