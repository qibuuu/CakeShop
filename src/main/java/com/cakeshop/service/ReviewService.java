package com.cakeshop.service;

import com.cakeshop.dto.request.CreateReviewRequest;
import com.cakeshop.dto.response.PageResponse;
import com.cakeshop.dto.response.ReviewResponse;
import com.cakeshop.entity.Order;
import com.cakeshop.entity.Product;
import com.cakeshop.entity.Review;
import com.cakeshop.entity.User;
import com.cakeshop.enums.OrderStatus;
import com.cakeshop.exception.BadRequestException;
import com.cakeshop.exception.ResourceNotFoundException;
import com.cakeshop.repository.OrderRepository;
import com.cakeshop.repository.ProductRepository;
import com.cakeshop.repository.ReviewRepository;
import com.cakeshop.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public PageResponse<ReviewResponse> getReviewsByProduct(Long productId, Pageable pageable) {
        Page<Review> reviewPage = reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(productId, pageable);
        List<ReviewResponse> content = reviewPage.getContent().stream()
                .map(this::convertToReviewResponse)
                .collect(Collectors.toList());

        return PageResponse.<ReviewResponse>builder()
                .content(content)
                .page(reviewPage.getNumber())
                .size(reviewPage.getSize())
                .totalElements(reviewPage.getTotalElements())
                .totalPages(reviewPage.getTotalPages())
                .last(reviewPage.isLast())
                .build();
    }

    @Transactional
    public ReviewResponse createReview(String email, CreateReviewRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        // If orderId is missing, try to resolve a delivered order that contains the product
        Order order = null;
        if (request.getOrderId() != null) {
            order = orderRepository.findById(request.getOrderId())
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        } else {
            // Search for user's DELIVERED orders that contain this product
            List<Order> deliveredOrders = orderRepository.findByUserIdAndStatus(user.getId(), OrderStatus.DELIVERED);
            for (Order o : deliveredOrders) {
                boolean containsProduct = o.getItems().stream()
                        .anyMatch(item -> item.getProduct().getId().equals(product.getId()));
                if (containsProduct) {
                    order = o;
                    break;
                }
            }
        }

        if (order == null) {
            throw new BadRequestException("Bạn chỉ đánh giá được sau khi đã mua sản phẩm này và đơn hàng giao thành công.");
        }

        // Check if review already exists
        if (reviewRepository.existsByProductIdAndUserIdAndOrderId(product.getId(), user.getId(), order.getId())) {
            throw new BadRequestException("Bạn đã đánh giá sản phẩm này cho đơn hàng tương ứng rồi.");
        }

        Review review = Review.builder()
                .product(product)
                .user(user)
                .order(order)
                .rating(request.getRating())
                .comment(request.getComment())
                .isApproved(false) // Admin must approve
                .build();

        Review saved = reviewRepository.save(review);
        return convertToReviewResponse(saved);
    }

    // ===== Admin moderation methods =====

    public PageResponse<ReviewResponse> getAllReviews(Pageable pageable) {
        Page<Review> reviewPage = reviewRepository.findAll(pageable);
        List<ReviewResponse> content = reviewPage.getContent().stream()
                .map(this::convertToReviewResponse)
                .collect(Collectors.toList());

        return PageResponse.<ReviewResponse>builder()
                .content(content)
                .page(reviewPage.getNumber())
                .size(reviewPage.getSize())
                .totalElements(reviewPage.getTotalElements())
                .totalPages(reviewPage.getTotalPages())
                .last(reviewPage.isLast())
                .build();
    }

    @Transactional
    public void approveReview(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        review.setIsApproved(true);
        reviewRepository.save(review);
    }

    @Transactional
    public void deleteReview(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        reviewRepository.delete(review);
    }

    private ReviewResponse convertToReviewResponse(Review r) {
        return ReviewResponse.builder()
                .id(r.getId())
                .productId(r.getProduct().getId())
                .userId(r.getUser().getId())
                .userFullName(r.getUser().getFullName())
                .userAvatarUrl(r.getUser().getAvatarUrl())
                .rating(r.getRating())
                .comment(r.getComment())
                .isApproved(r.getIsApproved())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
