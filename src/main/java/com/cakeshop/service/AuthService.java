package com.cakeshop.service;

import com.cakeshop.dto.request.*;
import com.cakeshop.dto.response.AuthResponse;
import com.cakeshop.dto.response.UserResponse;
import com.cakeshop.entity.User;
import com.cakeshop.enums.Role;
import com.cakeshop.exception.BadRequestException;
import com.cakeshop.exception.ConflictException;
import com.cakeshop.exception.ResourceNotFoundException;
import com.cakeshop.repository.UserRepository;
import com.cakeshop.security.JwtTokenProvider;
import com.cakeshop.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final TokenService tokenService;
    private final EmailService emailService;

    @Value("${app.jwt.access-token-expiry-ms}")
    private long accessTokenExpiryMs;

    // ===== Đăng ký =====
    @Transactional
    public void register(RegisterRequest request, String appBaseUrl) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email '" + request.getEmail() + "' đã được sử dụng");
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(Role.CUSTOMER)
                .isActive(true)
                .emailVerified(false)
                .build();

        userRepository.save(user);

        // Gửi email xác thực
        String verifyToken = tokenService.generateEmailVerifyToken(request.getEmail());
        String verifyUrl = appBaseUrl + "/auth/verify-email/" + verifyToken;
        emailService.sendEmailVerification(request.getEmail(), request.getFullName(), verifyUrl);

        log.info("✅ Đã đăng ký tài khoản mới: {}", request.getEmail());
    }

    // ===== Đăng nhập =====
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findByEmail(principal.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));

        if (!user.getEmailVerified()) {
            throw new BadRequestException("Vui lòng xác thực email trước khi đăng nhập");
        }

        String accessToken = tokenService.generateAccessToken(
                user.getId(), user.getEmail(), user.getRole().name());
        String refreshToken = tokenService.generateAndSaveRefreshToken(user.getId());

        log.info("🔐 User {} đã đăng nhập", user.getEmail());

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(accessTokenExpiryMs / 1000)
                .user(toUserResponse(user))
                .build();
    }

    // ===== Logout =====
    public void logout(String accessToken, Long userId) {
        tokenService.blacklistAccessToken(accessToken);
        tokenService.invalidateRefreshToken(userId);
        log.info("🔓 User {} đã đăng xuất", userId);
    }

    // ===== Refresh Token =====
    @Transactional(readOnly = true)
    public AuthResponse refreshToken(Long userId, String refreshToken) {
        if (!tokenService.validateRefreshToken(userId, refreshToken)) {
            throw new BadRequestException("Refresh token không hợp lệ hoặc đã hết hạn");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        String newAccessToken = tokenService.generateAccessToken(
                user.getId(), user.getEmail(), user.getRole().name());
        String newRefreshToken = tokenService.generateAndSaveRefreshToken(user.getId());

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .tokenType("Bearer")
                .expiresIn(accessTokenExpiryMs / 1000)
                .build();
    }

    // ===== Xác thực Email =====
    @Transactional
    public void verifyEmail(String token) {
        String email = tokenService.getEmailByVerifyToken(token);
        if (email == null) {
            throw new BadRequestException("Link xác thực không hợp lệ hoặc đã hết hạn");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng với email: " + email));

        if (user.getEmailVerified()) {
            throw new BadRequestException("Email này đã được xác thực");
        }

        user.setEmailVerified(true);
        userRepository.save(user);
        tokenService.deleteEmailVerifyToken(token);

        log.info("✅ Email xác thực thành công: {}", email);
    }

    // ===== Quên mật khẩu =====
    @Transactional(readOnly = true)
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy tài khoản với email: " + request.getEmail()));

        String otp = tokenService.generateAndSaveOtp(request.getEmail());
        emailService.sendPasswordResetOtp(request.getEmail(), user.getFullName(), otp);
        log.info("📧 Đã gửi OTP reset password tới {}", request.getEmail());
    }

    // ===== Đặt lại mật khẩu =====
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!tokenService.validateOtp(request.getEmail(), request.getOtp())) {
            throw new BadRequestException("Mã OTP không hợp lệ hoặc đã hết hạn");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy tài khoản với email: " + request.getEmail()));

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        tokenService.deleteOtp(request.getEmail());
        tokenService.invalidateRefreshToken(user.getId());

        log.info("🔑 User {} đã đặt lại mật khẩu thành công", request.getEmail());
    }

    // ===== Helper =====
    private UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .avatarUrl(user.getAvatarUrl())
                .role(user.getRole())
                .isActive(user.getIsActive())
                .emailVerified(user.getEmailVerified())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
