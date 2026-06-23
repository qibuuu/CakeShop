package com.cakeshop.service;

import com.cakeshop.dto.request.AddToCartRequest;
import com.cakeshop.dto.response.*;
import com.cakeshop.entity.*;
import com.cakeshop.exception.BadRequestException;
import com.cakeshop.exception.InsufficientStockException;
import com.cakeshop.exception.ResourceNotFoundException;
import com.cakeshop.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    // ===== Lấy giỏ hàng =====
    @Transactional(readOnly = true)
    public CartResponse getCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return buildCartResponse(cart);
    }

    // ===== Thêm sản phẩm =====
    @Transactional
    public CartResponse addItem(Long userId, AddToCartRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Sản phẩm", request.getProductId()));

        if (!product.getIsActive()) {
            throw new BadRequestException("Sản phẩm này hiện không còn bán");
        }
        if (product.getStockQuantity() < request.getQuantity()) {
            throw new InsufficientStockException(product.getName(),
                    request.getQuantity(), product.getStockQuantity());
        }

        Cart cart = getOrCreateCart(userId);

        Optional<CartItem> existingItem = cartItemRepository
                .findByCartIdAndProductId(cart.getId(), product.getId());

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            int newQty = item.getQuantity() + request.getQuantity();
            if (newQty > product.getStockQuantity()) {
                throw new InsufficientStockException(product.getName(),
                        newQty, product.getStockQuantity());
            }
            item.setQuantity(newQty);
            item.setUnitPrice(product.getEffectivePrice()); // Cập nhật giá mới nhất
            cartItemRepository.save(item);
        } else {
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(request.getQuantity())
                    .unitPrice(product.getEffectivePrice())
                    .build();
            cart.getItems().add(newItem);
        }

        Cart updated = cartRepository.save(cart);
        return buildCartResponse(updated);
    }

    // ===== Cập nhật số lượng =====
    @Transactional
    public CartResponse updateItem(Long userId, Long itemId, Integer quantity) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Giỏ hàng không tìm thấy"));

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Sản phẩm trong giỏ", itemId));

        if (quantity <= 0) {
            cart.getItems().remove(item);
            cartItemRepository.delete(item);
        } else {
            Product product = item.getProduct();
            if (quantity > product.getStockQuantity()) {
                throw new InsufficientStockException(product.getName(),
                        quantity, product.getStockQuantity());
            }
            item.setQuantity(quantity);
        }

        Cart updated = cartRepository.save(cart);
        return buildCartResponse(updated);
    }

    // ===== Xoá item =====
    @Transactional
    public CartResponse removeItem(Long userId, Long itemId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Giỏ hàng không tìm thấy"));

        cart.getItems().removeIf(i -> i.getId().equals(itemId));
        cartItemRepository.deleteById(itemId);
        Cart updated = cartRepository.save(cart);
        return buildCartResponse(updated);
    }

    // ===== Xoá toàn bộ giỏ =====
    @Transactional
    public void clearCart(Long userId) {
        Cart cart = cartRepository.findByUserId(userId).orElse(null);
        if (cart != null) {
            cart.getItems().clear();
            cartRepository.save(cart);
        }
    }

    // ===== Internal: Lấy hoặc tạo giỏ =====
    @Transactional
    public Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User", userId));
            Cart newCart = Cart.builder().user(user).build();
            return cartRepository.save(newCart);
        });
    }

    // ===== Build response =====
    private CartResponse buildCartResponse(Cart cart) {
        List<CartItemResponse> items = cart.getItems().stream().map(item -> {
            Product p = item.getProduct();
            return CartItemResponse.builder()
                    .itemId(item.getId())
                    .productId(p.getId())
                    .productName(p.getName())
                    .thumbnailUrl(p.getThumbnailUrl())
                    .unitPrice(item.getUnitPrice())
                    .currentPrice(p.getEffectivePrice())
                    .quantity(item.getQuantity())
                    .subtotal(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                    .stockQuantity(p.getStockQuantity())
                    .build();
        }).toList();

        BigDecimal subtotal = items.stream()
                .map(CartItemResponse::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return CartResponse.builder()
                .cartId(cart.getId())
                .items(items)
                .subtotal(subtotal)
                .totalItems(items.stream().mapToInt(CartItemResponse::getQuantity).sum())
                .build();
    }
}
