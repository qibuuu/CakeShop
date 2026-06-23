package com.cakeshop.controller.admin;

import com.cakeshop.dto.request.CreateCouponRequest;
import com.cakeshop.dto.response.ApiResponse;
import com.cakeshop.dto.response.CouponResponse;
import com.cakeshop.dto.response.PageResponse;
import com.cakeshop.entity.Coupon;
import com.cakeshop.exception.ConflictException;
import com.cakeshop.exception.ResourceNotFoundException;
import com.cakeshop.repository.CouponRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin/coupons")
@RequiredArgsConstructor
public class AdminCouponController {

    private final CouponRepository couponRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<CouponResponse>>> getAllCoupons(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Coupon> couponPage = couponRepository.findAll(pageable);

        List<CouponResponse> content = couponPage.getContent().stream()
                .map(this::convertToCouponResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(PageResponse.<CouponResponse>builder()
                .content(content)
                .page(couponPage.getNumber())
                .size(couponPage.getSize())
                .totalElements(couponPage.getTotalElements())
                .totalPages(couponPage.getTotalPages())
                .last(couponPage.isLast())
                .build()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CouponResponse>> createCoupon(@Valid @RequestBody CreateCouponRequest request) {
        if (couponRepository.findByCodeIgnoreCase(request.getCode()).isPresent()) {
            throw new ConflictException("Mã giảm giá '" + request.getCode() + "' đã tồn tại");
        }

        Coupon coupon = Coupon.builder()
                .code(request.getCode().toUpperCase())
                .discountType(request.getDiscountType())
                .discountValue(request.getDiscountValue())
                .minOrderValue(request.getMinOrderValue())
                .maxDiscount(request.getMaxDiscount())
                .usageLimit(request.getUsageLimit())
                .usedCount(0)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .isActive(true)
                .build();

        Coupon saved = couponRepository.save(coupon);
        return ResponseEntity.ok(ApiResponse.success(convertToCouponResponse(saved), "Coupon created successfully"));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<Void>> toggleCoupon(@PathVariable Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found"));
        coupon.setIsActive(!coupon.getIsActive());
        couponRepository.save(coupon);
        return ResponseEntity.ok(ApiResponse.success(null, "Coupon status toggled"));
    }

    private CouponResponse convertToCouponResponse(Coupon c) {
        return CouponResponse.builder()
                .id(c.getId())
                .code(c.getCode())
                .discountType(c.getDiscountType())
                .discountValue(c.getDiscountValue())
                .minOrderValue(c.getMinOrderValue())
                .maxDiscount(c.getMaxDiscount())
                .usageLimit(c.getUsageLimit())
                .usedCount(c.getUsedCount())
                .startDate(c.getStartDate())
                .endDate(c.getEndDate())
                .isActive(c.getIsActive())
                .build();
    }
}
