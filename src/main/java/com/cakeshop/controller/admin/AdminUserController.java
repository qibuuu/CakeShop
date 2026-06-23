package com.cakeshop.controller.admin;

import com.cakeshop.dto.response.*;
import com.cakeshop.entity.User;
import com.cakeshop.enums.Role;
import com.cakeshop.exception.ResourceNotFoundException;
import com.cakeshop.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Users", description = "Quản lý người dùng")
public class AdminUserController {

    private final UserRepository userRepository;

    @Operation(summary = "Danh sách người dùng")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<UserResponse>>> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String email) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> users = (email != null && !email.isBlank())
                ? userRepository.findAll((root, q, cb) ->
                        cb.like(cb.lower(root.get("email")), "%" + email.toLowerCase() + "%"), pageable)
                : userRepository.findAll(pageable);

        Page<UserResponse> responses = users.map(u -> UserResponse.builder()
                .id(u.getId()).email(u.getEmail()).fullName(u.getFullName())
                .phone(u.getPhone()).role(u.getRole()).isActive(u.getIsActive())
                .emailVerified(u.getEmailVerified()).createdAt(u.getCreatedAt()).build());

        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(responses)));
    }

    @Operation(summary = "Khoá/Mở khoá tài khoản")
    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Void>> toggleStatus(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        user.setIsActive(!user.getIsActive());
        userRepository.save(user);
        String msg = user.getIsActive() ? "Tài khoản đã được mở khoá" : "Tài khoản đã bị khoá";
        return ResponseEntity.ok(ApiResponse.success(null, msg));
    }

    @Operation(summary = "Thay đổi role người dùng")
    @PutMapping("/{id}/role")
    public ResponseEntity<ApiResponse<Void>> changeRole(
            @PathVariable Long id, @RequestParam Role role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        user.setRole(role);
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success(null,
                "Đã đổi role thành " + role.name()));
    }
}
