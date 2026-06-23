package com.cakeshop.dto.response;

import com.cakeshop.enums.PaymentMethod;
import com.cakeshop.enums.PaymentStatus;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PaymentResponse {
    private Long id;
    private PaymentMethod paymentMethod;
    private PaymentStatus status;
    private String transactionId;
    private BigDecimal amount;
    private LocalDateTime paidAt;
    private String redirectUrl; // Dành cho mock payment gateway
}
