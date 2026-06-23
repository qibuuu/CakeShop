package com.cakeshop.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class CreateReviewRequest {
    @NotNull(message = "Product ID không được để trống")
    private Long productId;

    @NotNull(message = "Order ID không được để trống")
    private Long orderId;

    @NotNull @Min(1) @Max(5)
    private Integer rating;

    @Size(max = 1000)
    private String comment;
}
