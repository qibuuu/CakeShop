package com.cakeshop.controller;

import com.cakeshop.dto.response.ApiResponse;
import com.cakeshop.dto.response.PaymentResponse;
import com.cakeshop.enums.PaymentMethod;
import com.cakeshop.security.UserPrincipal;
import com.cakeshop.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Thanh toán (có giả lập gateway)")
public class PaymentController {

    private final PaymentService paymentService;

    @Operation(summary = "Khởi tạo thanh toán cho đơn hàng")
    @PostMapping("/initiate")
    public ResponseEntity<ApiResponse<PaymentResponse>> initiatePayment(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam Long orderId,
            @RequestParam PaymentMethod method) {
        return ResponseEntity.ok(ApiResponse.success(
                paymentService.initiatePayment(orderId, method, principal.getId()),
                "Khởi tạo thanh toán thành công"));
    }

    @Operation(summary = "Callback từ payment gateway (giả lập)")
    @PostMapping("/callback/{method}")
    public ResponseEntity<ApiResponse<PaymentResponse>> handleCallback(
            @PathVariable String method,
            @RequestParam String transactionId,
            @RequestParam(defaultValue = "SUCCESS") String status) {
        return ResponseEntity.ok(ApiResponse.success(
                paymentService.handleCallback(transactionId, status)));
    }

    @Operation(summary = "Kiểm tra trạng thái thanh toán của đơn hàng")
    @GetMapping("/{orderId}/status")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPaymentStatus(
            @PathVariable Long orderId) {
        return ResponseEntity.ok(ApiResponse.success(
                paymentService.getPaymentStatus(orderId)));
    }

    @Operation(summary = "Mock gateway UI — Để test thanh toán online")
    @GetMapping("/mock-gateway")
    public ResponseEntity<String> mockGateway(
            @RequestParam String method,
            @RequestParam String txnId,
            @RequestParam String orderCode,
            @RequestParam String amount) {
        // Trang HTML giả lập giao diện payment gateway
        String html = """
                <!DOCTYPE html>
                <html>
                <head><title>%s — Mock Payment Gateway</title>
                <style>body{font-family:Arial;display:flex;justify-content:center;align-items:center;height:100vh;margin:0;background:#f0f2f5}
                .card{background:white;padding:40px;border-radius:16px;box-shadow:0 4px 24px rgba(0,0,0,.1);text-align:center;max-width:400px}
                .amount{font-size:28px;color:#f5576c;font-weight:bold;margin:20px 0}
                .btn{padding:14px 28px;border:none;border-radius:8px;cursor:pointer;font-size:16px;margin:8px}
                .success{background:linear-gradient(135deg,#11998e,#38ef7d);color:white}
                .fail{background:linear-gradient(135deg,#f093fb,#f5576c);color:white}</style>
                </head>
                <body>
                <div class="card">
                    <h2>🏧 %s Gateway</h2>
                    <p>Mã đơn hàng: <strong>#%s</strong></p>
                    <p>Mã giao dịch: <code>%s</code></p>
                    <div class="amount">%s VNĐ</div>
                    <form method="POST" action="/api/payments/callback/%s">
                        <input type="hidden" name="transactionId" value="%s">
                        <button class="btn success" name="status" value="SUCCESS">✅ Thanh toán thành công</button>
                        <button class="btn fail" name="status" value="FAILED">❌ Từ chối thanh toán</button>
                    </form>
                </div>
                </body>
                </html>
                """.formatted(method, method, orderCode, txnId, amount, method, txnId);
        return ResponseEntity.ok()
                .header("Content-Type", "text/html;charset=UTF-8")
                .body(html);
    }
}
