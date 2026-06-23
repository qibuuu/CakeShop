package com.cakeshop.service;

import com.cakeshop.dto.response.PaymentResponse;
import com.cakeshop.entity.Order;
import com.cakeshop.entity.Payment;
import com.cakeshop.enums.OrderStatus;
import com.cakeshop.enums.PaymentMethod;
import com.cakeshop.enums.PaymentStatus;
import com.cakeshop.exception.BadRequestException;
import com.cakeshop.exception.ResourceNotFoundException;
import com.cakeshop.repository.OrderRepository;
import com.cakeshop.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    @Value("${app.payment.mock-delay-ms:1500}")
    private long mockDelayMs;

    // ===== Khởi tạo thanh toán =====
    @Transactional
    public PaymentResponse initiatePayment(Long orderId, PaymentMethod method, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));

        if (!order.getUser().getId().equals(userId)) {
            throw new BadRequestException("Bạn không có quyền thanh toán đơn hàng này");
        }

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new BadRequestException("Đơn hàng không ở trạng thái có thể thanh toán");
        }

        // Kiểm tra đã có payment chưa
        paymentRepository.findByOrderId(orderId).ifPresent(p -> {
            if (p.getStatus() == PaymentStatus.SUCCESS) {
                throw new BadRequestException("Đơn hàng này đã được thanh toán");
            }
            paymentRepository.delete(p);
        });

        // Tạo payment record
        String transactionId = "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Payment payment = Payment.builder()
                .order(order)
                .paymentMethod(method)
                .status(PaymentStatus.PENDING)
                .transactionId(transactionId)
                .amount(order.getTotalAmount())
                .build();

        PaymentResponse.PaymentResponseBuilder responseBuilder = PaymentResponse.builder()
                .transactionId(transactionId)
                .paymentMethod(method)
                .amount(order.getTotalAmount());

        // ===== Mock payment gateway =====
        if (method == PaymentMethod.COD) {
            // COD: confirm ngay lập tức
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setPaidAt(LocalDateTime.now());
            payment.setGatewayResponse(buildMockResponse("COD", true, transactionId));
            order.setStatus(OrderStatus.CONFIRMED);
            orderRepository.save(order);
            responseBuilder.status(PaymentStatus.SUCCESS).paidAt(payment.getPaidAt());
            log.info("💵 COD payment confirmed for order #{}", order.getOrderCode());

        } else {
            // Online payment: tạo mock redirect URL
            String redirectUrl = buildMockRedirectUrl(method, transactionId, order.getOrderCode());
            payment.setGatewayResponse(buildMockResponse(method.name(), false, transactionId));
            responseBuilder.status(PaymentStatus.PENDING).redirectUrl(redirectUrl);
            log.info("🔗 Redirect URL generated for {} order #{}", method, order.getOrderCode());
        }

        paymentRepository.save(payment);

        return responseBuilder
                .id(payment.getId())
                .build();
    }

    // ===== Callback giả lập từ payment gateway =====
    @Transactional
    public PaymentResponse handleCallback(String transactionId, String status) {
        Payment payment = paymentRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy giao dịch: " + transactionId));

        boolean isSuccess = "SUCCESS".equalsIgnoreCase(status);
        payment.setStatus(isSuccess ? PaymentStatus.SUCCESS : PaymentStatus.FAILED);

        Map<String, Object> response = new HashMap<>(payment.getGatewayResponse() != null
                ? payment.getGatewayResponse() : new HashMap<>());
        response.put("callbackStatus", status);
        response.put("callbackTime", LocalDateTime.now().toString());
        payment.setGatewayResponse(response);

        if (isSuccess) {
            payment.setPaidAt(LocalDateTime.now());
            Order order = payment.getOrder();
            order.setStatus(OrderStatus.CONFIRMED);
            orderRepository.save(order);
            log.info("✅ Payment SUCCESS for order #{}", order.getOrderCode());
        } else {
            log.warn("❌ Payment FAILED for transaction {}", transactionId);
        }

        paymentRepository.save(payment);

        return PaymentResponse.builder()
                .id(payment.getId())
                .transactionId(transactionId)
                .status(payment.getStatus())
                .paymentMethod(payment.getPaymentMethod())
                .amount(payment.getAmount())
                .paidAt(payment.getPaidAt())
                .build();
    }

    // ===== Kiểm tra trạng thái =====
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentStatus(Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy thanh toán cho đơn hàng: " + orderId));

        return PaymentResponse.builder()
                .id(payment.getId())
                .transactionId(payment.getTransactionId())
                .status(payment.getStatus())
                .paymentMethod(payment.getPaymentMethod())
                .amount(payment.getAmount())
                .paidAt(payment.getPaidAt())
                .build();
    }

    // ===== Helpers =====
    private String buildMockRedirectUrl(PaymentMethod method, String txnId, String orderCode) {
        return "http://localhost:8080/api/payments/mock-gateway?method=" + method.name()
                + "&txnId=" + txnId
                + "&orderCode=" + orderCode
                + "&amount=100000";
    }

    private Map<String, Object> buildMockResponse(String gateway, boolean immediate, String txnId) {
        Map<String, Object> res = new HashMap<>();
        res.put("gateway", gateway);
        res.put("transactionId", txnId);
        res.put("immediateConfirm", immediate);
        res.put("mockResponse", true);
        res.put("createdAt", LocalDateTime.now().toString());
        return res;
    }
}
