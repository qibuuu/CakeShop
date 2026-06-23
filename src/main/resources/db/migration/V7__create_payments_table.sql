-- V7: Create payments table
CREATE TABLE payments (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id         BIGINT NOT NULL UNIQUE,
    payment_method   ENUM('COD','BANK_TRANSFER','MOMO','VNPAY','ZALOPAY') NOT NULL,
    status           ENUM('PENDING','SUCCESS','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
    transaction_id   VARCHAR(100),
    amount           DECIMAL(12,2) NOT NULL,
    gateway_response JSON,
    paid_at          DATETIME(6),
    created_at       DATETIME(6) NOT NULL,
    CONSTRAINT fk_pay_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_pay_txn (transaction_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
