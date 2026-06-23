package com.cakeshop.util;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

public class OrderCodeGenerator {

    private static final AtomicInteger counter = new AtomicInteger(0);
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");

    /**
     * Generate: ORD-20240622-0001
     */
    public static String generate() {
        String date = LocalDateTime.now().format(FORMATTER);
        int seq = counter.incrementAndGet() % 10000;
        return String.format("ORD-%s-%04d", date, seq);
    }

    private OrderCodeGenerator() {}
}
