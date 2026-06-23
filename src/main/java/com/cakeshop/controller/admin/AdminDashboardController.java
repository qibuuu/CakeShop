package com.cakeshop.controller.admin;

import com.cakeshop.dto.response.*;
import com.cakeshop.entity.Order;
import com.cakeshop.enums.OrderStatus;
import com.cakeshop.repository.*;
import com.cakeshop.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/admin/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','STAFF')")
@Tag(name = "Admin - Dashboard", description = "Thống kê tổng quan")
public class AdminDashboardController {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ReviewRepository reviewRepository;

    @Operation(summary = "Lấy thống kê tổng quan")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getStats() {
        LocalDateTime todayStart = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        LocalDateTime monthStart = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);

        long totalUsers = userRepository.count();
        long totalOrders = orderRepository.count();
        long pendingOrders = orderRepository.findByStatusOrderByCreatedAtDesc(
                OrderStatus.PENDING, org.springframework.data.domain.Pageable.unpaged()).getTotalElements();

        BigDecimal todayRevenue = orderRepository.sumRevenueBetween(todayStart, LocalDateTime.now());
        BigDecimal monthRevenue = orderRepository.sumRevenueBetween(monthStart, LocalDateTime.now());
        BigDecimal totalRevenue = orderRepository.sumRevenueBetween(
                LocalDateTime.of(2000, 1, 1, 0, 0), LocalDateTime.now());

        long totalProducts = productRepository.count();
        long outOfStock = productRepository.findAll().stream()
                .filter(p -> p.getStockQuantity() == 0 && p.getIsActive()).count();

        long pendingReviews = reviewRepository.findAllByOrderByCreatedAtDesc(
                org.springframework.data.domain.Pageable.unpaged()).stream()
                .filter(r -> !r.getIsApproved()).count();

        DashboardStatsResponse stats = DashboardStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalOrders(totalOrders)
                .pendingOrders(pendingOrders)
                .todayRevenue(todayRevenue)
                .monthRevenue(monthRevenue)
                .totalRevenue(totalRevenue)
                .totalProducts(totalProducts)
                .outOfStockProducts(outOfStock)
                .pendingReviews(pendingReviews)
                .build();

        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
