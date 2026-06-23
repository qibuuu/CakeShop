package com.cakeshop.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CreateProductRequest {
    @NotBlank @Size(max = 255) private String name;
    private String description;
    @NotNull @DecimalMin("0") private BigDecimal price;
    private BigDecimal discountPrice;
    @NotNull @Min(0) private Integer stockQuantity;
    private Long categoryId;
    private String thumbnailUrl;
    private List<String> imageUrls;
    private Boolean featured = false;
    private Boolean active = true;
}
