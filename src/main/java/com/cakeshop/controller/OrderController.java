package com.cakeshop.controller;

import com.cakeshop.dto.request.CreateOrderRequest;
import com.cakeshop.dto.response.*;
import com.cakeshop.enums.OrderStatus;
import com.cakeshop.security.UserPrincipal;
import com.cakeshop.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
@Tag(name = "Orders", description = "Quản lý đơn hàng")
public class OrderController {

    private final OrderService orderService;

    @Operation(summary = "Tạo đơn hàng từ giỏ hàng")
    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        orderService.createOrder(principal.getId(), request),
                        "Đặt hàng thành công! 🎉"));
    }

    @Operation(summary = "Lịch sử đơn hàng của tôi")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> getMyOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.getMyOrders(principal.getId(), page, size)));
    }

    @Operation(summary = "Chi tiết đơn hàng")
    @GetMapping("/{orderCode}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String orderCode) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.getOrderByCode(orderCode, principal.getId())));
    }

    @Operation(summary = "Huỷ đơn hàng (chỉ khi PENDING)")
    @PostMapping("/{orderCode}/cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String orderCode) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.cancelOrder(orderCode, principal.getId()),
                "Đơn hàng đã được huỷ"));
    }
}
