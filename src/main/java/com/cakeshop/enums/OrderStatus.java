package com.cakeshop.enums;

public enum OrderStatus {
    PENDING,        // Chờ xác nhận
    CONFIRMED,      // Đã xác nhận
    PREPARING,      // Đang chuẩn bị
    SHIPPING,       // Đang giao
    DELIVERED,      // Đã giao
    CANCELLED,      // Đã huỷ
    REFUNDED        // Đã hoàn tiền
}
