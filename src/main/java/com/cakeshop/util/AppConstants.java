package com.cakeshop.util;

import java.math.BigDecimal;

public class AppConstants {
    public static final String REFRESH_TOKEN_PREFIX = "refresh:";
    public static final String BLACKLIST_TOKEN_PREFIX = "blacklist:";
    public static final String EMAIL_VERIFY_PREFIX = "email_verify:";
    public static final String OTP_PREFIX = "otp:";

    public static final BigDecimal SHIPPING_FEE = new BigDecimal("30000");
    public static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("500000");

    public static final int DEFAULT_PAGE_SIZE = 12;
    public static final int MAX_PAGE_SIZE = 100;

    private AppConstants() {}
}
