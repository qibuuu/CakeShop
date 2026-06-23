import { Link } from 'react-router-dom'
import { FiShoppingCart } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'
import './ProductCard.css'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { isAuthenticated } = useAuth()

  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated) {
      toast.info('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng')
      return
    }
    try {
      await addToCart(product.id, 1)
      toast.success('Đã thêm sản phẩm vào giỏ hàng!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi thêm vào giỏ')
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const discountPercent = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0

  return (
    <Link to={`/products/${product.slug}`} className="product-card">
      <div className="product-image-wrapper">
        <img
          src={product.thumbnailUrl || '/placeholder-cake.jpg'}
          alt={product.name}
          className="product-card-image"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&auto=format&fit=crop&q=60'
          }}
        />
        {discountPercent > 0 && (
          <span className="badge badge-sale">-{discountPercent}%</span>
        )}
        {product.featured && (
          <span className="badge badge-featured">Nổi bật</span>
        )}
      </div>

      <div className="product-info">
        <p className="product-category">{product.categoryName || 'Bánh ngọt'}</p>
        <h3 className="product-title">{product.name}</h3>

        <div className="product-rating">
          <span className="stars">{'★'.repeat(5)}</span>
          <span className="rating-text">(5.0)</span>
        </div>

        <div className="product-card-footer">
          <div className="product-price">
            {product.discountPrice ? (
              <>
                <span className="price-current">{formatPrice(product.discountPrice)}</span>
                <span className="price-old">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="price-current">{formatPrice(product.price)}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            className="btn-icon add-to-cart-btn"
            title="Thêm vào giỏ"
          >
            <FiShoppingCart size={18} />
          </button>
        </div>
      </div>
    </Link>
  )
}
