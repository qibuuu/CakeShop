package com.cakeshop.controller;

import com.cakeshop.dto.request.AddToCartRequest;
import com.cakeshop.dto.response.ApiResponse;
import com.cakeshop.dto.response.CartResponse;
import com.cakeshop.dto.response.CouponResponse;
import com.cakeshop.security.UserPrincipal;
import com.cakeshop.service.CartService;
import com.cakeshop.service.CouponService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
@Tag(name = "Cart", description = "Quản lý giỏ hàng")
public class CartController {

    private final CartService cartService;
    private final CouponService couponService;

    @Operation(summary = "Lấy giỏ hàng của tôi")
    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(cartService.getCart(principal.getId())));
    }

    @Operation(summary = "Thêm sản phẩm vào giỏ")
    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddToCartRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                cartService.addItem(principal.getId(), request),
                "Đã thêm vào giỏ hàng"));
    }

    @Operation(summary = "Cập nhật số lượng sản phẩm")
    @PutMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long itemId,
            @RequestParam @Min(0) @Max(99) Integer quantity) {
        return ResponseEntity.ok(ApiResponse.success(
                cartService.updateItem(principal.getId(), itemId, quantity)));
    }

    @Operation(summary = "Xoá sản phẩm khỏi giỏ")
    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long itemId) {
        return ResponseEntity.ok(ApiResponse.success(
                cartService.removeItem(principal.getId(), itemId),
                "Đã xoá khỏi giỏ hàng"));
    }

    @Operation(summary = "Xoá toàn bộ giỏ hàng")
    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart(
            @AuthenticationPrincipal UserPrincipal principal) {
        cartService.clearCart(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "Đã xoá toàn bộ giỏ hàng"));
    }

    @Operation(summary = "Kiểm tra mã giảm giá")
    @PostMapping("/validate-coupon")
    public ResponseEntity<ApiResponse<CouponResponse>> validateCoupon(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam String code,
            @RequestParam BigDecimal subtotal) {
        CouponResponse response = couponService.validateAndCalculate(code, subtotal);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
