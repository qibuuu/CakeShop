package com.cakeshop.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class InsufficientStockException extends RuntimeException {
    public InsufficientStockException(String productName, int requested, int available) {
        super(String.format("Sản phẩm '%s': yêu cầu %d nhưng chỉ còn %d trong kho",
                productName, requested, available));
    }
}
