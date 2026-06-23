package com.cakeshop.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class AddToCartRequest {
    @NotNull(message = "Product ID không được để trống")
    private Long productId;

    @NotNull @Min(value = 1, message = "Số lượng phải ít nhất là 1")
    @Max(value = 99, message = "Số lượng không được vượt quá 99")
    private Integer quantity;
}
