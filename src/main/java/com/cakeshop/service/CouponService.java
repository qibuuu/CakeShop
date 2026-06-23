package com.cakeshop.service;

import com.cakeshop.dto.response.CouponResponse;
import com.cakeshop.entity.Coupon;
import com.cakeshop.enums.DiscountType;
import com.cakeshop.exception.BadRequestException;
import com.cakeshop.exception.ResourceNotFoundException;
import com.cakeshop.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Slf4j
public class CouponService {

    private final CouponRepository couponRepository;

    // ===== Validate và tính discount =====
    @Transactional(readOnly = true)
    public CouponResponse validateAndCalculate(String code, BigDecimal subtotal) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new BadRequestException("Mã giảm giá '" + code + "' không tồn tại"));

        validateCoupon(coupon, subtotal);

        BigDecimal discount = calculateDiscount(coupon, subtotal);

        return CouponResponse.builder()
                .id(coupon.getId())
                .code(coupon.getCode())
                .discountType(coupon.getDiscountType())
                .discountValue(coupon.getDiscountValue())
                .minOrderValue(coupon.getMinOrderValue())
                .maxDiscount(coupon.getMaxDiscount())
                .calculatedDiscount(discount)
                .message("Áp dụng thành công! Giảm " + discount.toPlainString() + "đ")
                .build();
    }

    // ===== Tính discount (dùng nội bộ khi tạo order) =====
    public BigDecimal calculateDiscount(Coupon coupon, BigDecimal subtotal) {
        BigDecimal discount;
        if (coupon.getDiscountType() == DiscountType.PERCENTAGE) {
            discount = subtotal.multiply(coupon.getDiscountValue())
                               .divide(BigDecimal.valueOf(100), 0, RoundingMode.FLOOR);
            if (coupon.getMaxDiscount() != null) {
                discount = discount.min(coupon.getMaxDiscount());
            }
        } else {
            discount = coupon.getDiscountValue().min(subtotal);
        }
        return discount.max(BigDecimal.ZERO);
    }

    // ===== Validate coupon rules =====
    public void validateCoupon(Coupon coupon, BigDecimal subtotal) {
        if (!coupon.getIsActive()) {
            throw new BadRequestException("Mã giảm giá đã bị vô hiệu hóa");
        }

        LocalDate today = LocalDate.now();
        if (coupon.getStartDate() != null && today.isBefore(coupon.getStartDate())) {
            throw new BadRequestException("Mã giảm giá chưa đến ngày sử dụng");
        }
        if (coupon.getEndDate() != null && today.isAfter(coupon.getEndDate())) {
            throw new BadRequestException("Mã giảm giá đã hết hạn");
        }

        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new BadRequestException("Mã giảm giá đã hết lượt sử dụng");
        }

        if (subtotal.compareTo(coupon.getMinOrderValue()) < 0) {
            throw new BadRequestException(
                    "Đơn hàng cần tối thiểu " + coupon.getMinOrderValue().toPlainString()
                    + "đ để sử dụng mã này");
        }
    }

    // ===== Increment used count =====
    @Transactional
    public void incrementUsedCount(String code) {
        couponRepository.findByCodeIgnoreCase(code).ifPresent(coupon -> {
            coupon.setUsedCount(coupon.getUsedCount() + 1);
            couponRepository.save(coupon);
        });
    }

    public Coupon findByCode(String code) {
        return couponRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon: " + code));
    }
}
