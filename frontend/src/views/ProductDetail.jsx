import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { FiShoppingCart, FiArrowLeft, FiPlus, FiMinus, FiStar } from 'react-icons/fi'
import { productApi, reviewApi } from '../api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'
import './ProductDetail.css'

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { isAuthenticated, user } = useAuth()

  // State
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [reviews, setReviews] = useState([])
  const [relatedProducts, setRelatedProducts] = useState([])

  // Review form state
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true)
      try {
        const res = await productApi.getBySlug(slug)
        setProduct(res.data)
        setQty(1)

        // Fetch reviews
        const reviewsRes = await productApi.getReviews(res.data.id, { size: 10 })
        setReviews(reviewsRes.data?.content || [])

        // Fetch related products (e.g. from same category)
        if (res.data.categorySlug) {
          const relatedRes = await productApi.getByCategorySlug(res.data.categorySlug, { size: 4 })
          const filtered = (relatedRes.data?.content || []).filter(p => p.id !== res.data.id)
          setRelatedProducts(filtered)
        }
      } catch (err) {
        toast.error('Không tìm thấy sản phẩm!')
        navigate('/products')
      } finally {
        setLoading(false)
      }
    }
    fetchProductDetails()
  }, [slug, navigate])

  const handleQtyChange = (val) => {
    if (val < 1) return
    if (product && val > product.stockQuantity) {
      toast.warning(`Chỉ còn ${product.stockQuantity} sản phẩm trong kho`)
      return
    }
    setQty(val)
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Vui lòng đăng nhập để thêm vào giỏ')
      navigate('/login')
      return
    }
    try {
      await addToCart(product.id, qty)
      toast.success('Đã thêm sản phẩm vào giỏ hàng!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi thêm sản phẩm')
    }
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!comment.trim()) {
      toast.error('Vui lòng nhập nội dung đánh giá')
      return
    }
    setSubmittingReview(true)
    try {
      // Find a mock or placeholder orderId (or check if user actually purchased in backend)
      // The API endpoint needs: { productId, rating, comment }
      await reviewApi.create({
        productId: product.id,
        rating,
        comment: comment.trim()
      })
      toast.success('Gửi đánh giá thành công! Đang chờ duyệt.')
      setComment('')
      setRating(5)
      // Refetch reviews
      const reviewsRes = await productApi.getReviews(product.id, { size: 10 })
      setReviews(reviewsRes.data?.content || [])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bạn chỉ đánh giá được sau khi đã mua sản phẩm này.')
    } finally {
      setSubmittingReview(false)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  if (loading) {
    return (
      <div className="loading-spinner-container">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!product) return null

  return (
    <div className="product-detail-page container">
      {/* Back button */}
      <Link to="/products" className="back-link">
        <FiArrowLeft /> Quay lại danh sách bánh
      </Link>

      <div className="product-detail-grid">
        {/* Gallery */}
        <div className="product-gallery">
          <div className="main-image-wrapper">
            <img
              src={product.thumbnailUrl || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&auto=format&fit=crop&q=80'}
              alt={product.name}
              className="main-gallery-image"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&auto=format&fit=crop&q=80'
              }}
            />
          </div>
        </div>

        {/* Product Info Summary */}
        <div className="product-detail-info">
          <span className="info-category">{product.categoryName || 'Bánh kem'}</span>
          <h1 className="info-title">{product.name}</h1>

          {/* Stars */}
          <div className="info-rating">
            <div className="stars-wrapper">
              {'★'.repeat(5)}
            </div>
            <span className="rating-count">({reviews.length} đánh giá)</span>
          </div>

          {/* Pricing */}
          <div className="info-price">
            {product.discountPrice ? (
              <>
                <span className="price-discount">{formatPrice(product.discountPrice)}</span>
                <span className="price-original">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="price-discount">{formatPrice(product.price)}</span>
            )}
          </div>

          <p className="info-desc">{product.description || 'Hương vị thơm ngon hảo hạng được tạo bởi các thợ bánh chuyên nghiệp của chúng tôi.'}</p>

          {/* Stock */}
          <div className="info-stock">
            <span className="label">Trạng thái:</span>
            {product.stockQuantity > 0 ? (
              <span className="status instock">Còn hàng ({product.stockQuantity} bánh có sẵn)</span>
            ) : (
              <span className="status outofstock">Hết hàng</span>
            )}
          </div>

          {/* Purchase Actions */}
          {product.stockQuantity > 0 && (
            <div className="purchase-actions">
              <div className="qty-picker">
                <button onClick={() => handleQtyChange(qty - 1)} className="qty-btn">
                  <FiMinus />
                </button>
                <span className="qty-val">{qty}</span>
                <button onClick={() => handleQtyChange(qty + 1)} className="qty-btn">
                  <FiPlus />
                </button>
              </div>

              <button onClick={handleAddToCart} className="btn btn-primary add-cart-large">
                <FiShoppingCart /> Thêm Vào Giỏ Hàng
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Review Section */}
      <section className="product-reviews-section">
        <h2 className="section-title">Đánh giá từ khách hàng</h2>

        <div className="reviews-layout">
          {/* List reviews */}
          <div className="reviews-list">
            {reviews.length > 0 ? (
              reviews.map((rev) => (
                <div key={rev.id} className="review-item">
                  <div className="review-header">
                    <div className="review-author">
                      <div className="author-avatar">
                        {rev.userName?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <h4>{rev.userName || 'Khách hàng'}</h4>
                        <span className="review-date">{new Date(rev.createdAt).toLocaleDateString('vi-VN')}</span>
                      </div>
                    </div>
                    <div className="review-stars">
                      {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                    </div>
                  </div>
                  <p className="review-comment">{rev.comment}</p>
                </div>
              ))
            ) : (
              <p className="no-reviews-text">Chưa có đánh giá nào cho sản phẩm này.</p>
            )}
          </div>

          {/* Review form */}
          {isAuthenticated && (
            <div className="review-form-card">
              <h3>Viết đánh giá của bạn</h3>
              <form onSubmit={handleReviewSubmit} className="review-form">
                <div className="rating-select-group">
                  <label>Đánh giá sao:</label>
                  <div className="rating-stars-input">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setRating(val)}
                        className={`star-input-btn ${val <= rating ? 'active' : ''}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="comment">Nhận xét:</label>
                  <textarea
                    id="comment"
                    rows="4"
                    placeholder="Chia sẻ trải nghiệm của bạn về món bánh này..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="form-textarea"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn btn-primary w-100"
                >
                  {submittingReview ? 'Đang gửi...' : 'Gửi Đánh Giá'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="related-products-section">
          <h2 className="section-title">Sản phẩm liên quan</h2>
          <div className="products-grid">
            {relatedProducts.map((prod) => (
              <div key={prod.id} className="related-prod-card-wrapper">
                {/* We map a simple card layout */}
                <Link to={`/products/${prod.slug}`} className="product-card">
                  <div className="product-image-wrapper">
                    <img src={prod.thumbnailUrl} alt={prod.name} onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500' }} />
                  </div>
                  <div className="product-info">
                    <h3 className="product-title">{prod.name}</h3>
                    <div className="product-price">
                      <span className="price-current">{formatPrice(prod.price)}</span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
