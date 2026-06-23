package com.cakeshop.dto.response;

import com.cakeshop.enums.OrderStatus;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderResponse {
    private Long id;
    private String orderCode;
    private OrderStatus status;
    private BigDecimal subtotal;
    private BigDecimal shippingFee;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private String couponCode;
    private String note;
    private AddressResponse shippingAddress;
    private List<OrderItemResponse> items;
    private PaymentResponse payment;
    private List<OrderStatusHistoryResponse> statusHistory;
    private LocalDateTime createdAt;
}
