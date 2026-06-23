package com.cakeshop.controller.admin;

import com.cakeshop.dto.response.*;
import com.cakeshop.enums.OrderStatus;
import com.cakeshop.security.UserPrincipal;
import com.cakeshop.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/orders")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','STAFF')")
@Tag(name = "Admin - Orders", description = "Quản lý đơn hàng")
public class AdminOrderController {

    private final OrderService orderService;

    @Operation(summary = "Tất cả đơn hàng (có filter theo status)")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) OrderStatus status) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.getAllOrders(page, size, status)));
    }

    @Operation(summary = "Chi tiết đơn hàng (admin)")
    @GetMapping("/{orderCode}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrder(@PathVariable String orderCode) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.getOrderByCode(orderCode, null)));
    }

    @Operation(summary = "Cập nhật trạng thái đơn hàng")
    @PatchMapping("/{orderCode}/status")
    public ResponseEntity<ApiResponse<OrderResponse>> updateStatus(
            @PathVariable String orderCode,
            @RequestParam OrderStatus status,
            @RequestParam(required = false) String note,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.updateStatus(orderCode, status, note, principal.getId()),
                "Đã cập nhật trạng thái đơn hàng thành " + status.name()));
    }
}
