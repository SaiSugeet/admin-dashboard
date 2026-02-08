USE ecommerce_admin;

-- Insert admins
INSERT INTO admins (username, email, password, role) VALUES
('admin', 'admin@shop.com', '$2a$10$XQZ9Z9Z9Z9Z9Z9Z9Z9Z9Z9', 'admin'),
('manager', 'manager@shop.com', '$2a$10$XQZ9Z9Z9Z9Z9Z9Z9Z9Z9Z9', 'manager');

-- Insert customers
INSERT INTO customers (name, email, phone, address, city, country) VALUES
('John Doe', 'john@example.com', '+1234567890', '123 Main St', 'New York', 'USA'),
('Jane Smith', 'jane@example.com', '+1234567891', '456 Oak Ave', 'Los Angeles', 'USA'),
('Mike Johnson', 'mike@example.com', '+1234567892', '789 Pine Rd', 'Chicago', 'USA'),
('Sarah Williams', 'sarah@example.com', '+1234567893', '321 Elm St', 'Houston', 'USA'),
('David Brown', 'david@example.com', '+1234567894', '654 Maple Dr', 'Phoenix', 'USA');

-- Insert products
INSERT INTO products (name, description, price, category, sku, stock_quantity, status) VALUES
('Classic White T-Shirt', 'Premium cotton t-shirt', 29.99, 'T-Shirts', 'TSH-001', 150, 'active'),
('Blue Denim Jeans', 'Comfortable slim fit jeans', 79.99, 'Jeans', 'JNS-001', 85, 'active'),
('Black Leather Jacket', 'Genuine leather jacket', 199.99, 'Jackets', 'JKT-001', 25, 'active'),
('Red Hoodie', 'Warm fleece hoodie', 49.99, 'Hoodies', 'HOD-001', 120, 'active'),
('Gray Sweatpants', 'Comfortable jogger pants', 39.99, 'Pants', 'PNT-001', 95, 'active'),
('White Sneakers', 'Casual sports shoes', 89.99, 'Shoes', 'SHO-001', 60, 'active'),
('Summer Dress', 'Floral print dress', 59.99, 'Dresses', 'DRS-001', 45, 'active'),
('Polo Shirt', 'Classic polo shirt', 34.99, 'Shirts', 'SHT-001', 8, 'active'),
('Winter Coat', 'Heavy winter coat', 149.99, 'Coats', 'COT-001', 5, 'active'),
('Cargo Shorts', 'Multi-pocket shorts', 44.99, 'Shorts', 'SRT-001', 70, 'active');

-- Insert product variants
INSERT INTO product_variants (product_id, size, color, stock_quantity) VALUES
(1, 'S', 'White', 50), (1, 'M', 'White', 60), (1, 'L', 'White', 40),
(2, '30', 'Blue', 30), (2, '32', 'Blue', 35), (2, '34', 'Blue', 20),
(3, 'M', 'Black', 10), (3, 'L', 'Black', 10), (3, 'XL', 'Black', 5);

-- Insert orders
INSERT INTO orders (order_id, customer_id, total_amount, status, payment_method, payment_status, shipping_address) VALUES
('ORD-1001', 1, 109.98, 'completed', 'Credit Card', 'paid', '123 Main St, New York, USA'),
('ORD-1002', 2, 199.99, 'shipped', 'PayPal', 'paid', '456 Oak Ave, Los Angeles, USA'),
('ORD-1003', 3, 79.99, 'processing', 'Credit Card', 'paid', '789 Pine Rd, Chicago, USA'),
('ORD-1004', 4, 149.98, 'pending', 'Debit Card', 'pending', '321 Elm St, Houston, USA'),
('ORD-1005', 5, 89.99, 'completed', 'Credit Card', 'paid', '654 Maple Dr, Phoenix, USA'),
('ORD-1006', 1, 59.99, 'completed', 'PayPal', 'paid', '123 Main St, New York, USA'),
('ORD-1007', 2, 129.98, 'shipped', 'Credit Card', 'paid', '456 Oak Ave, Los Angeles, USA');

-- Insert order items
INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
(1, 1, 2, 29.99), (1, 5, 1, 39.99),
(2, 3, 1, 199.99),
(3, 2, 1, 79.99),
(4, 4, 2, 49.99), (4, 5, 1, 39.99),
(5, 6, 1, 89.99),
(6, 7, 1, 59.99),
(7, 1, 1, 29.99), (7, 8, 2, 34.99);

-- Insert payments
INSERT INTO payments (order_id, amount, payment_method, transaction_id, status) VALUES
(1, 109.98, 'Credit Card', 'TXN-001', 'completed'),
(2, 199.99, 'PayPal', 'TXN-002', 'completed'),
(3, 79.99, 'Credit Card', 'TXN-003', 'completed'),
(5, 89.99, 'Credit Card', 'TXN-005', 'completed'),
(6, 59.99, 'PayPal', 'TXN-006', 'completed'),
(7, 129.98, 'Credit Card', 'TXN-007', 'completed');

-- Insert coupons
INSERT INTO coupons (code, discount_type, discount_value, min_purchase, max_uses, valid_until, is_active) VALUES
('SAVE10', 'percentage', 10, 50, 100, '2026-12-31', TRUE),
('WELCOME20', 'percentage', 20, 100, 50, '2026-06-30', TRUE),
('FLAT50', 'fixed', 50, 200, NULL, '2026-12-31', TRUE),
('SUMMER15', 'percentage', 15, 75, 200, '2026-08-31', TRUE),
('NEWUSER', 'percentage', 25, 0, 100, '2026-12-31', TRUE);
