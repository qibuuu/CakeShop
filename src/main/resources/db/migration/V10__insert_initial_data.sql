-- V10: Insert initial data (Admin account + Sample categories + Products + Coupon)

-- ===== Admin account (password: Admin@123) =====
INSERT INTO users (email, password_hash, full_name, phone, role, is_active, email_verified, created_at)
VALUES (
    'admin@cakeshop.com',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj2NJbfCKIZa',
    'CakeShop Admin',
    '0901234567',
    'ADMIN',
    TRUE,
    TRUE,
    NOW()
);

-- ===== Sample categories =====
INSERT INTO categories (name, slug, description, is_active) VALUES
('Bánh sinh nhật', 'banh-sinh-nhat', 'Bánh sinh nhật đủ kiểu dáng', TRUE),
('Bánh cupcake', 'banh-cupcake', 'Cupcake tươi ngon', TRUE),
('Bánh mousse', 'banh-mousse', 'Bánh mousse mịn màng', TRUE),
('Bánh tart', 'banh-tart', 'Bánh tart trái cây', TRUE),
('Bánh cookie', 'banh-cookie', 'Cookie thủ công', TRUE);

-- ===== Sample products =====
INSERT INTO products (name, slug, description, price, discount_price, stock_quantity, category_id, is_active, is_featured, created_at)
VALUES
('Bánh Sinh Nhật Socola Classic', 'banh-sinh-nhat-socola-classic',
 'Bánh sinh nhật socola đậm đà với lớp kem tươi mịn màng. Được làm từ nguyên liệu cao cấp nhập khẩu.',
 350000, 299000, 20, 1, TRUE, TRUE, NOW()),

('Bánh Sinh Nhật Vị Dâu Tây', 'banh-sinh-nhat-vi-dau-tay',
 'Bánh kem dâu tây tươi ngọt ngào, phù hợp cho mọi lứa tuổi.',
 380000, NULL, 15, 1, TRUE, TRUE, NOW()),

('Cupcake Socola Hạt Điều', 'cupcake-socola-hat-dieu',
 'Set 6 cupcake socola với topping hạt điều rang thơm bùi.',
 180000, 159000, 30, 2, TRUE, FALSE, NOW()),

('Bánh Mousse Xoài Nhiệt Đới', 'banh-mousse-xoai-nhiet-doi',
 'Mousse xoài mát lạnh, vị chua ngọt tự nhiên từ xoài tươi nhập khẩu.',
 320000, NULL, 10, 3, TRUE, TRUE, NOW()),

('Bánh Tart Chanh Leo', 'banh-tart-chanh-leo',
 'Tart chanh leo vỏ giòn, nhân chua ngọt đặc trưng.',
 250000, 220000, 25, 4, TRUE, FALSE, NOW()),

('Cookie Butter Kẹo Mặn', 'cookie-butter-keo-man',
 'Cookie bơ kẹo mặn, giòn thơm, đóng hộp sang trọng — quà tặng lý tưởng.',
 150000, NULL, 50, 5, TRUE, FALSE, NOW());

-- ===== Sample coupons =====
INSERT INTO coupons (code, discount_type, discount_value, min_order_value, max_discount, usage_limit, start_date, end_date, is_active)
VALUES
('WELCOME10',  'PERCENTAGE', 10, 200000, 50000,  100, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), TRUE),
('SALE50K',    'FIXED',      50000, 300000, NULL,   50, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY), TRUE),
('BIGBUY20',   'PERCENTAGE', 20, 500000, 100000, 20, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 7 DAY), TRUE);
