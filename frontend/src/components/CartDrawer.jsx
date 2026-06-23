import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiX, FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'
import { formatPrice } from '../utils/format'
import './CartDrawer.css'

export default function CartDrawer() {
  const { cart, isOpen, setIsOpen, updateItem, removeItem, itemCount } = useCart()
  const { isAuthenticated } = useAuth()

  // Close on ESC
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setIsOpen(false) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [setIsOpen])

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  const handleQtyChange = async (itemId, newQty) => {
    if (newQty < 0) return
    try {
      await updateItem(itemId, newQty)
      if (newQty === 0) toast.info('Đã xoá sản phẩm khỏi giỏ hàng')
    } catch (e) {
      toast.error('Không thể cập nhật số lượng')
    }
  }

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId)
      toast.success('Đã xoá sản phẩm')
    } catch {
      toast.error('Không thể xoá sản phẩm')
    }
  }

  if (!isOpen) return null

  return (
    <>
      <div className="cart-overlay" onClick={() => setIsOpen(false)} />
      <aside className="cart-drawer">
        {/* Header */}
        <div className="cart-header">
          <div>
            <h3 className="cart-title">Giỏ hàng của tôi</h3>
            {itemCount > 0 && (
              <p className="cart-count">{itemCount} sản phẩm</p>
            )}
          </div>
          <button className="btn-icon" onClick={() => setIsOpen(false)}>
            <FiX size={22} />
          </button>
        </div>

        {/* Content */}
        {!isAuthenticated ? (
          <div className="cart-empty">
            <span className="cart-empty-icon">🔐</span>
            <p>Vui lòng đăng nhập để xem giỏ hàng</p>
            <Link
              to="/login"
              className="btn btn-primary"
              onClick={() => setIsOpen(false)}
            >
              Đăng nhập ngay
            </Link>
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty-icon">🛒</span>
            <p className="cart-empty-title">Giỏ hàng đang trống</p>
            <p className="cart-empty-sub">Hãy thêm những chiếc bánh thơm ngon!</p>
            <Link
              to="/products"
              className="btn btn-primary"
              onClick={() => setIsOpen(false)}
            >
              Khám phá ngay <FiArrowRight />
            </Link>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="cart-items">
              {cart.items.map((item) => (
                <div key={item.itemId} className="cart-item">
                  <div className="cart-item-img">
                    {item.thumbnailUrl ? (
                      <img src={`/api/files/images/${item.thumbnailUrl}`} alt={item.productName} />
                    ) : (
                      <div className="cart-item-placeholder">🎂</div>
                    )}
                  </div>
                  <div className="cart-item-info">
                    <p className="cart-item-name">{item.productName}</p>
                    <p className="cart-item-price price">
                      {formatPrice(item.unitPrice)}
                    </p>
                    {item.currentPrice < item.unitPrice && (
                      <p className="cart-item-warn">⚠️ Giá đã thay đổi</p>
                    )}
                    <div className="cart-item-actions">
                      <div className="qty-control">
                        <button
                          className="qty-btn"
                          onClick={() => handleQtyChange(item.itemId, item.quantity - 1)}
                        >−</button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => handleQtyChange(item.itemId, item.quantity + 1)}
                          disabled={item.quantity >= item.stockQuantity}
                        >+</button>
                      </div>
                      <button
                        className="cart-remove-btn"
                        onClick={() => handleRemove(item.itemId)}
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="cart-item-subtotal">
                    {formatPrice(item.subtotal)}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="cart-footer">
              <div className="cart-summary">
                <div className="cart-summary-row">
                  <span>Tạm tính</span>
                  <span className="font-semibold">{formatPrice(cart.subtotal)}</span>
                </div>
                <div className="cart-summary-row">
                  <span className="text-muted" style={{fontSize:'0.8rem'}}>
                    Phí ship: Miễn phí khi đơn {'>'} 500.000đ
                  </span>
                </div>
              </div>
              <Link
                to="/checkout"
                className="btn btn-primary w-full"
                onClick={() => setIsOpen(false)}
              >
                <FiShoppingBag /> Đặt hàng ngay
              </Link>
              <Link
                to="/cart"
                className="btn btn-ghost w-full"
                onClick={() => setIsOpen(false)}
              >
                Xem giỏ hàng đầy đủ
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
