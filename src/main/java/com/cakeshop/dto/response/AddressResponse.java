package com.cakeshop.dto.response;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AddressResponse {
    private Long id;
    private String fullName;
    private String phone;
    private String province;
    private String district;
    private String ward;
    private String street;
    private Boolean isDefault;
    private String fullAddress; // Địa chỉ đầy đủ được format
}
