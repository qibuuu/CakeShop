package com.cakeshop.service;

import com.cakeshop.security.JwtTokenProvider;
import com.cakeshop.util.AppConstants;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class TokenService {

    private final JwtTokenProvider jwtTokenProvider;

    @Value("${app.jwt.access-token-expiry-ms}")
    private long accessTokenExpiryMs;

    @Value("${app.jwt.refresh-token-expiry-ms}")
    private long refreshTokenExpiryMs;

    // ===== In-Memory Cache with TTL =====
    private static class CacheEntry {
        String value;
        long expiryTime;

        CacheEntry(String value, long ttlMs) {
            this.value = value;
            this.expiryTime = System.currentTimeMillis() + ttlMs;
        }

        boolean isExpired() {
            return System.currentTimeMillis() > expiryTime;
        }
    }

    private final ConcurrentHashMap<String, CacheEntry> cache = new ConcurrentHashMap<>();

    private void set(String key, String value, long ttlMs) {
        cache.put(key, new CacheEntry(value, ttlMs));
        // Clean expired entries if cache grows
        if (cache.size() > 1000) {
            cache.entrySet().removeIf(entry -> entry.getValue().isExpired());
        }
    }

    private String get(String key) {
        CacheEntry entry = cache.get(key);
        if (entry == null) return null;
        if (entry.isExpired()) {
            cache.remove(key);
            return null;
        }
        return entry.value;
    }

    private void delete(String key) {
        cache.remove(key);
    }

    // ===== Access Token =====
    public String generateAccessToken(Long userId, String email, String role) {
        return jwtTokenProvider.generateAccessToken(userId, email, role);
    }

    // ===== Refresh Token =====
    public String generateAndSaveRefreshToken(Long userId) {
        String refreshToken = UUID.randomUUID().toString();
        String key = AppConstants.REFRESH_TOKEN_PREFIX + userId;
        set(key, refreshToken, refreshTokenExpiryMs);
        log.debug("Đã lưu refresh token cho userId={}", userId);
        return refreshToken;
    }

    public boolean validateRefreshToken(Long userId, String refreshToken) {
        String key = AppConstants.REFRESH_TOKEN_PREFIX + userId;
        String stored = get(key);
        return refreshToken.equals(stored);
    }

    public void invalidateRefreshToken(Long userId) {
        delete(AppConstants.REFRESH_TOKEN_PREFIX + userId);
    }

    // ===== Blacklist Access Token (Logout) =====
    public void blacklistAccessToken(String token) {
        String key = AppConstants.BLACKLIST_TOKEN_PREFIX + token;
        set(key, "1", accessTokenExpiryMs);
    }

    public boolean isTokenBlacklisted(String token) {
        String key = AppConstants.BLACKLIST_TOKEN_PREFIX + token;
        return get(key) != null;
    }

    // ===== Email Verification Token =====
    public String generateEmailVerifyToken(String email) {
        String token = UUID.randomUUID().toString();
        String key = AppConstants.EMAIL_VERIFY_PREFIX + token;
        set(key, email, 60 * 60 * 1000); // 60 minutes
        return token;
    }

    public String getEmailByVerifyToken(String token) {
        return get(AppConstants.EMAIL_VERIFY_PREFIX + token);
    }

    public void deleteEmailVerifyToken(String token) {
        delete(AppConstants.EMAIL_VERIFY_PREFIX + token);
    }

    // ===== OTP for Password Reset =====
    public String generateAndSaveOtp(String email) {
        String otp = String.format("%06d", (int) (Math.random() * 1000000));
        String key = AppConstants.OTP_PREFIX + email;
        set(key, otp, 10 * 60 * 1000); // 10 minutes
        return otp;
    }

    public boolean validateOtp(String email, String otp) {
        String key = AppConstants.OTP_PREFIX + email;
        String stored = get(key);
        return otp.equals(stored);
    }

    public void deleteOtp(String email) {
        delete(AppConstants.OTP_PREFIX + email);
    }
}
