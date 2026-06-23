package com.cakeshop.service;

import com.cakeshop.dto.request.CreateOrderRequest;
import com.cakeshop.dto.response.*;
import com.cakeshop.entity.*;
import com.cakeshop.enums.OrderStatus;
import com.cakeshop.exception.BadRequestException;
import com.cakeshop.exception.InsufficientStockException;
import com.cakeshop.exception.ResourceNotFoundException;
import com.cakeshop.repository.*;
import com.cakeshop.util.AppConstants;
import com.cakeshop.util.OrderCodeGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final AddressRepository addressRepository;
    private final CartService cartService;
    private final CouponService couponService;
    private final EmailService emailService;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    // ===== Tạo đơn hàng =====
    @Transactional
    public OrderResponse createOrder(Long userId, CreateOrderRequest request) {
        // 1. Lấy user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        // 2. Lấy địa chỉ giao hàng
        Address address = addressRepository.findByIdAndUserId(request.getAddressId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Địa chỉ không tồn tại hoặc không thuộc về bạn"));

        // 3. Lấy giỏ hàng
        Cart cart = cartService.getOrCreateCart(userId);
        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Giỏ hàng của bạn đang trống");
        }

        // 4. Tính subtotal và tạo order items (Pessimistic lock stock)
        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {
            Product product = productRepository.findByIdWithLock(cartItem.getProduct().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Sản phẩm", cartItem.getProduct().getId()));

            if (product.getStockQuantity() < cartItem.getQuantity()) {
                throw new InsufficientStockException(product.getName(),
                        cartItem.getQuantity(), product.getStockQuantity());
            }

            BigDecimal itemSubtotal = cartItem.getUnitPrice()
                    .multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            subtotal = subtotal.add(itemSubtotal);

            OrderItem orderItem = OrderItem.builder()
                    .productName(product.getName())
                    .product(product)
                    .quantity(cartItem.getQuantity())
                    .unitPrice(cartItem.getUnitPrice())
                    .subtotal(itemSubtotal)
                    .build();
            orderItems.add(orderItem);

            // Trừ tồn kho
            product.setStockQuantity(product.getStockQuantity() - cartItem.getQuantity());
            productRepository.save(product);
        }

        // 5. Tính shipping fee
        BigDecimal shippingFee = subtotal.compareTo(AppConstants.FREE_SHIPPING_THRESHOLD) >= 0
                ? BigDecimal.ZERO : AppConstants.SHIPPING_FEE;

        // 6. Tính discount từ coupon
        BigDecimal discountAmount = BigDecimal.ZERO;
        String couponCode = null;
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            Coupon coupon = couponService.findByCode(request.getCouponCode());
            couponService.validateCoupon(coupon, subtotal);
            discountAmount = couponService.calculateDiscount(coupon, subtotal);
            couponCode = request.getCouponCode().toUpperCase();
            couponService.incrementUsedCount(couponCode);
        }

        // 7. Tạo Order
        BigDecimal totalAmount = subtotal.add(shippingFee).subtract(discountAmount)
                .max(BigDecimal.ZERO);

        Order order = Order.builder()
                .orderCode(OrderCodeGenerator.generate())
                .user(user)
                .address(address)
                .status(OrderStatus.PENDING)
                .subtotal(subtotal)
                .shippingFee(shippingFee)
                .discountAmount(discountAmount)
                .totalAmount(totalAmount)
                .couponCode(couponCode)
                .note(request.getNote())
                .build();

        orderItems.forEach(item -> item.setOrder(order));
        order.getItems().addAll(orderItems);

        // 8. Ghi status history
        OrderStatusHistory history = OrderStatusHistory.builder()
                .order(order)
                .oldStatus(null)
                .newStatus(OrderStatus.PENDING.name())
                .note("Đơn hàng được tạo")
                .changedBy(user)
                .build();
        order.getStatusHistory().add(history);

        Order saved = orderRepository.save(order);

        // 9. Xoá giỏ hàng
        cartService.clearCart(userId);

        // 10. Gửi email xác nhận
        NumberFormat nf = NumberFormat.getInstance(new Locale("vi", "VN"));
        emailService.sendOrderConfirmation(user.getEmail(), user.getFullName(),
                saved.getOrderCode(), nf.format(totalAmount));

        log.info("✅ Tạo đơn hàng #{} thành công cho user {}", saved.getOrderCode(), userId);
        return toOrderResponse(saved);
    }

    // ===== Lấy danh sách đơn hàng của user =====
    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getMyOrders(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return PageResponse.from(orders.map(this::toOrderResponse));
    }

    // ===== Chi tiết đơn hàng =====
    @Transactional(readOnly = true)
    public OrderResponse getOrderByCode(String orderCode, Long userId) {
        Order order = (userId != null)
                ? orderRepository.findByOrderCodeAndUserId(orderCode, userId)
                        .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng không tồn tại: " + orderCode))
                : orderRepository.findByOrderCode(orderCode)
                        .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng không tồn tại: " + orderCode));
        return toOrderResponse(order);
    }

    // ===== Huỷ đơn hàng =====
    @Transactional
    public OrderResponse cancelOrder(String orderCode, Long userId) {
        Order order = orderRepository.findByOrderCodeAndUserId(orderCode, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng không tồn tại: " + orderCode));

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new BadRequestException("Chỉ có thể huỷ đơn hàng ở trạng thái PENDING");
        }

        // Hoàn lại tồn kho
        for (OrderItem item : order.getItems()) {
            productRepository.findById(item.getProduct().getId()).ifPresent(p -> {
                p.setStockQuantity(p.getStockQuantity() + item.getQuantity());
                productRepository.save(p);
            });
        }

        OrderStatus oldStatus = order.getStatus();
        order.setStatus(OrderStatus.CANCELLED);

        User user = userRepository.findById(userId).orElse(null);
        OrderStatusHistory history = OrderStatusHistory.builder()
                .order(order)
                .oldStatus(oldStatus.name())
                .newStatus(OrderStatus.CANCELLED.name())
                .note("Khách hàng huỷ đơn")
                .changedBy(user)
                .build();
        order.getStatusHistory().add(history);

        return toOrderResponse(orderRepository.save(order));
    }

    // ===== Admin: Cập nhật trạng thái =====
    @Transactional
    public OrderResponse updateStatus(String orderCode, OrderStatus newStatus,
                                       String note, Long adminId) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng: " + orderCode));

        OrderStatus oldStatus = order.getStatus();
        order.setStatus(newStatus);

        User admin = userRepository.findById(adminId).orElse(null);
        OrderStatusHistory history = OrderStatusHistory.builder()
                .order(order)
                .oldStatus(oldStatus.name())
                .newStatus(newStatus.name())
                .note(note)
                .changedBy(admin)
                .build();
        order.getStatusHistory().add(history);

        return toOrderResponse(orderRepository.save(order));
    }

    // ===== Admin: Lấy tất cả đơn hàng =====
    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getAllOrders(int page, int size, OrderStatus status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orders = (status != null)
                ? orderRepository.findByStatusOrderByCreatedAtDesc(status, pageable)
                : orderRepository.findAll(pageable);
        return PageResponse.from(orders.map(this::toOrderResponse));
    }

    // ===== Internal getter =====
    @Transactional(readOnly = true)
    public Order getOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
    }

    // ===== Build response =====
    private OrderResponse toOrderResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream().map(item ->
                OrderItemResponse.builder()
                        .id(item.getId())
                        .productId(item.getProduct() != null ? item.getProduct().getId() : null)
                        .productName(item.getProductName())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .subtotal(item.getSubtotal())
                        .build()
        ).toList();

        AddressResponse addressResponse = null;
        if (order.getAddress() != null) {
            Address a = order.getAddress();
            String full = String.join(", ", a.getStreet(), a.getWard(), a.getDistrict(), a.getProvince());
            addressResponse = AddressResponse.builder()
                    .id(a.getId()).fullName(a.getFullName()).phone(a.getPhone())
                    .province(a.getProvince()).district(a.getDistrict())
                    .ward(a.getWard()).street(a.getStreet()).fullAddress(full).build();
        }

        List<OrderStatusHistoryResponse> histories = order.getStatusHistory().stream().map(h ->
                OrderStatusHistoryResponse.builder()
                        .oldStatus(h.getOldStatus())
                        .newStatus(h.getNewStatus())
                        .note(h.getNote())
                        .changedBy(h.getChangedBy() != null ? h.getChangedBy().getFullName() : "System")
                        .changedAt(h.getChangedAt())
                        .build()
        ).toList();

        PaymentResponse paymentResponse = null;
        if (order.getPayment() != null) {
            Payment p = order.getPayment();
            paymentResponse = PaymentResponse.builder()
                    .id(p.getId()).paymentMethod(p.getPaymentMethod())
                    .status(p.getStatus()).transactionId(p.getTransactionId())
                    .amount(p.getAmount()).paidAt(p.getPaidAt()).build();
        }

        return OrderResponse.builder()
                .id(order.getId())
                .orderCode(order.getOrderCode())
                .status(order.getStatus())
                .subtotal(order.getSubtotal())
                .shippingFee(order.getShippingFee())
                .discountAmount(order.getDiscountAmount())
                .totalAmount(order.getTotalAmount())
                .couponCode(order.getCouponCode())
                .note(order.getNote())
                .shippingAddress(addressResponse)
                .items(items)
                .payment(paymentResponse)
                .statusHistory(histories)
                .createdAt(order.getCreatedAt())
                .build();
    }
}
