package com.cakeshop.dto.request;

import com.cakeshop.enums.DiscountType;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data @NoArgsConstructor @AllArgsConstructor
public class CreateCouponRequest {
    @NotBlank @Size(max = 50) private String code;
    @NotNull private DiscountType discountType;
    @NotNull @DecimalMin("0.01") private BigDecimal discountValue;
    private BigDecimal minOrderValue = BigDecimal.ZERO;
    private BigDecimal maxDiscount;
    private Integer usageLimit;
    private LocalDate startDate;
    private LocalDate endDate;
}
