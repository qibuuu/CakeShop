package com.cakeshop.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.email.from-address}")
    private String fromAddress;

    @Value("${app.email.from-name}")
    private String fromName;

    // ===== Xác thực Email đăng ký =====
    @Async
    public void sendEmailVerification(String toEmail, String fullName, String verifyUrl) {
        String subject = "🎂 CakeShop - Xác thực tài khoản của bạn";
        String html = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #f093fb, #f5576c); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                        <h1 style="color: white; margin: 0;">🎂 CakeShop</h1>
                    </div>
                    <div style="background: #fff; padding: 30px; border: 1px solid #e0e0e0;">
                        <h2>Chào %s! 👋</h2>
                        <p>Cảm ơn bạn đã đăng ký tài khoản tại CakeShop. Vui lòng nhấn vào nút bên dưới để xác thực email của bạn.</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="%s" style="background: linear-gradient(135deg, #f093fb, #f5576c); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-size: 16px; font-weight: bold;">
                                ✅ Xác thực Email
                            </a>
                        </div>
                        <p style="color: #666; font-size: 14px;">Link này sẽ hết hạn sau <strong>60 phút</strong>.</p>
                        <p style="color: #999; font-size: 12px;">Nếu bạn không đăng ký tài khoản, hãy bỏ qua email này.</p>
                    </div>
                    <div style="background: #f5f5f5; padding: 15px; text-align: center; border-radius: 0 0 10px 10px;">
                        <p style="margin: 0; color: #999; font-size: 12px;">© 2024 CakeShop. All rights reserved.</p>
                    </div>
                </div>
                """.formatted(fullName, verifyUrl);
        sendHtmlEmail(toEmail, subject, html);
    }

    // ===== OTP Reset Password =====
    @Async
    public void sendPasswordResetOtp(String toEmail, String fullName, String otp) {
        String subject = "🔐 CakeShop - Mã OTP đặt lại mật khẩu";
        String html = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                        <h1 style="color: white; margin: 0;">🎂 CakeShop</h1>
                    </div>
                    <div style="background: #fff; padding: 30px; border: 1px solid #e0e0e0;">
                        <h2>Xin chào %s!</h2>
                        <p>Bạn đã yêu cầu đặt lại mật khẩu. Sử dụng mã OTP bên dưới:</p>
                        <div style="background: #f8f9fa; border: 2px dashed #667eea; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0;">
                            <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #667eea;">%s</span>
                        </div>
                        <p style="color: #dc3545;"><strong>⚠️ Mã OTP có hiệu lực trong 10 phút.</strong></p>
                        <p style="color: #999; font-size: 12px;">Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.</p>
                    </div>
                </div>
                """.formatted(fullName, otp);
        sendHtmlEmail(toEmail, subject, html);
    }

    // ===== Xác nhận đơn hàng =====
    @Async
    public void sendOrderConfirmation(String toEmail, String fullName, String orderCode,
                                       String totalAmount) {
        String subject = "🎉 CakeShop - Xác nhận đơn hàng #" + orderCode;
        String html = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #11998e, #38ef7d); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                        <h1 style="color: white; margin: 0;">🎂 CakeShop</h1>
                    </div>
                    <div style="background: #fff; padding: 30px; border: 1px solid #e0e0e0;">
                        <h2>Đơn hàng của bạn đã được xác nhận! 🎉</h2>
                        <p>Chào <strong>%s</strong>,</p>
                        <p>Cảm ơn bạn đã đặt hàng tại CakeShop. Đơn hàng của bạn đang được xử lý.</p>
                        <div style="background: #f8f9fa; border-radius: 10px; padding: 20px; margin: 20px 0;">
                            <p style="margin: 5px 0;"><strong>Mã đơn hàng:</strong> <span style="color: #11998e; font-size: 18px;">#%s</span></p>
                            <p style="margin: 5px 0;"><strong>Tổng tiền:</strong> <span style="color: #dc3545; font-size: 18px;">%s VNĐ</span></p>
                        </div>
                        <p>Chúng tôi sẽ thông báo khi đơn hàng được giao. Cảm ơn bạn! 💕</p>
                    </div>
                </div>
                """.formatted(fullName, orderCode, totalAmount);
        sendHtmlEmail(toEmail, subject, html);
    }

    // ===== Private helper =====
    private void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromAddress, fromName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("✉️ Đã gửi email '{}' tới {}", subject, to);
        } catch (MessagingException e) {
            log.error("❌ Không thể gửi email tới {}: {}", to, e.getMessage());
        } catch (Exception e) {
            log.error("❌ Lỗi gửi email: {}", e.getMessage(), e);
        }
    }
}
