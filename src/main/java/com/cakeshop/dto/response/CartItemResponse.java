package com.cakeshop.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CartItemResponse {
    private Long itemId;
    private Long productId;
    private String productName;
    private String thumbnailUrl;
    private BigDecimal unitPrice;
    private BigDecimal currentPrice; // Giá hiện tại của sản phẩm
    private Integer quantity;
    private BigDecimal subtotal;
    private Integer stockQuantity;
}
