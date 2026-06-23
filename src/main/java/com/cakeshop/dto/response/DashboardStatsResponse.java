package com.cakeshop.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DashboardStatsResponse {
    private Long totalUsers;
    private Long totalOrders;
    private Long pendingOrders;
    private BigDecimal todayRevenue;
    private BigDecimal monthRevenue;
    private BigDecimal totalRevenue;
    private Long totalProducts;
    private Long outOfStockProducts;
    private Long pendingReviews;
}
