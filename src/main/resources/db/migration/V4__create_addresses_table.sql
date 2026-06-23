-- V4: Create addresses table
CREATE TABLE addresses (
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id   BIGINT NOT NULL,
    full_name VARCHAR(100),
    phone     VARCHAR(20),
    province  VARCHAR(100),
    district  VARCHAR(100),
    ward      VARCHAR(100),
    street    TEXT,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_addr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_addr_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
