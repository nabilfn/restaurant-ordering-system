-- =========================================
-- DEMO USERS (password = password123)
-- =========================================

INSERT INTO users (name, email, password_hash, role, points)
VALUES
('Admin Demo', 'admin@demo.com', '$2b$10$examplehash', 'admin', 0),
('POS Staff', 'pos@demo.com', '$2b$10$examplehash', 'pos', 0),
('Kitchen Staff', 'kitchen@demo.com', '$2b$10$examplehash', 'kitchen', 0),
('Customer Demo', 'customer@demo.com', '$2b$10$examplehash', 'customer', 150);

-- =========================================
-- MENU ITEMS
-- =========================================

INSERT INTO menu_items (name, price, category, is_available, prep_time_estimate)
VALUES
('Nasi Lemak', 10.50, 'Main Course', TRUE, 10),
('Chicken Chop', 18.90, 'Main Course', TRUE, 20),
('Spaghetti Carbonara', 16.50, 'Main Course', TRUE, 15),
('French Fries', 6.50, 'Sides', TRUE, 8),
('Garlic Bread', 5.50, 'Sides', TRUE, 6),
('Teh Tarik', 3.50, 'Beverages', TRUE, 3),
('Iced Lemon Tea', 4.50, 'Beverages', TRUE, 3),
('Chocolate Cake', 8.00, 'Desserts', TRUE, 5);

