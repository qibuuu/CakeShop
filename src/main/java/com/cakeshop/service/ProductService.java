package com.cakeshop.service;

import com.cakeshop.dto.request.CreateProductRequest;
import com.cakeshop.dto.response.PageResponse;
import com.cakeshop.dto.response.ProductResponse;
import com.cakeshop.entity.Category;
import com.cakeshop.entity.Product;
import com.cakeshop.entity.ProductImage;
import com.cakeshop.exception.ResourceNotFoundException;
import com.cakeshop.repository.CategoryRepository;
import com.cakeshop.repository.ProductRepository;
import com.cakeshop.util.SlugUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public PageResponse<ProductResponse> getAllProducts(
            int page, int size, String search, String category, Boolean featured, String sort) {

        Sort sortOrder = Sort.by("createdAt").descending();
        if (sort != null) {
            switch (sort) {
                case "price-asc":
                    sortOrder = Sort.by("price").ascending();
                    break;
                case "price-desc":
                    sortOrder = Sort.by("price").descending();
                    break;
                case "name-asc":
                    sortOrder = Sort.by("name").ascending();
                    break;
            }
        }

        Pageable pageable = PageRequest.of(page, size, sortOrder);
        Page<Product> productPage;

        if (category != null && !category.isEmpty()) {
            productPage = productRepository.findByCategorySlug(category, pageable);
        } else if (search != null && !search.isEmpty()) {
            productPage = productRepository.searchByKeyword(search, pageable);
        } else if (featured != null && featured) {
            productPage = productRepository.findByIsActiveTrueAndIsFeaturedTrue(pageable);
        } else {
            // General query - for normal users, only active ones
            productPage = productRepository.findAll(pageable); // Can be wrapped by specification or custom query
        }

        List<ProductResponse> content = productPage.getContent().stream()
                .map(this::convertToProductResponse)
                .collect(Collectors.toList());

        return PageResponse.<ProductResponse>builder()
                .content(content)
                .page(productPage.getNumber())
                .size(productPage.getSize())
                .totalElements(productPage.getTotalElements())
                .totalPages(productPage.getTotalPages())
                .last(productPage.isLast())
                .build();
    }

    public ProductResponse getProductBySlug(String slug) {
        Product product = productRepository.findBySlugAndIsActiveTrue(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with slug: " + slug));
        return convertToProductResponse(product);
    }

    public List<ProductResponse> getFeaturedProducts() {
        Pageable pageable = PageRequest.of(0, 8);
        return productRepository.findByIsActiveTrueAndIsFeaturedTrue(pageable).getContent().stream()
                .map(this::convertToProductResponse)
                .collect(Collectors.toList());
    }

    // ===== Admin Product CRUD =====

    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        String slug = SlugUtils.toSlug(request.getName());
        if (productRepository.existsBySlug(slug)) {
            slug = slug + "-" + System.currentTimeMillis() / 1000;
        }

        Product product = Product.builder()
                .name(request.getName())
                .slug(slug)
                .description(request.getDescription())
                .price(request.getPrice())
                .discountPrice(request.getDiscountPrice())
                .stockQuantity(request.getStockQuantity())
                .category(category)
                .thumbnailUrl(request.getThumbnailUrl())
                .isActive(request.getActive() != null ? request.getActive() : true)
                .isFeatured(request.getFeatured() != null ? request.getFeatured() : false)
                .build();

        // Handle additional images if provided
        if (request.getImageUrls() != null) {
            List<ProductImage> images = request.getImageUrls().stream()
                    .map(url -> ProductImage.builder().product(product).imageUrl(url).build())
                    .collect(Collectors.toList());
            product.setImages(images);
        }

        Product saved = productRepository.save(product);
        return convertToProductResponse(saved);
    }

    @Transactional
    public ProductResponse updateProduct(Long id, CreateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountPrice(request.getDiscountPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setCategory(category);
        product.setThumbnailUrl(request.getThumbnailUrl());
        if (request.getActive() != null) product.setIsActive(request.getActive());
        if (request.getFeatured() != null) product.setIsFeatured(request.getFeatured());

        Product saved = productRepository.save(product);
        return convertToProductResponse(saved);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        // Soft delete: set isActive to false
        product.setIsActive(false);
        productRepository.save(product);
    }

    @Transactional
    public void updateStock(Long id, Integer quantity) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        product.setStockQuantity(quantity);
        productRepository.save(product);
    }

    private ProductResponse convertToProductResponse(Product p) {
        BigDecimal effective = p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice();
        List<String> imageUrls = p.getImages() != null
                ? p.getImages().stream().map(ProductImage::getImageUrl).collect(Collectors.toList())
                : new ArrayList<>();

        return ProductResponse.builder()
                .id(p.getId())
                .name(p.getName())
                .slug(p.getSlug())
                .description(p.getDescription())
                .price(p.getPrice())
                .discountPrice(p.getDiscountPrice())
                .effectivePrice(effective)
                .stockQuantity(p.getStockQuantity())
                .thumbnailUrl(p.getThumbnailUrl())
                .imageUrls(imageUrls)
                .categoryId(p.getCategory() != null ? p.getCategory().getId() : null)
                .categoryName(p.getCategory() != null ? p.getCategory().getName() : null)
                .isActive(p.getIsActive())
                .isFeatured(p.getIsFeatured())
                .averageRating(5.0) // Mock rating
                .reviewCount(0L)    // Mock count
                .createdAt(p.getCreatedAt())
                .build();
    }
}
