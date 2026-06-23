package com.cakeshop.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderStatusHistoryResponse {
    private String oldStatus;
    private String newStatus;
    private String note;
    private String changedBy;
    private LocalDateTime changedAt;
}
