-- V2: Create categories table (hỗ trợ phân cấp)
CREATE TABLE categories (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    slug        VARCHAR(120) UNIQUE,
    description TEXT,
    image_url   VARCHAR(500),
    parent_id   BIGINT,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_cat_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
