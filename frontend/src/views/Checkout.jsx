import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { userApi, orderApi, cartApi } from '../api'
import { FiMapPin, FiCreditCard, FiPercent, FiTrash } from 'react-icons/fi'
import { toast } from 'react-toastify'
import './Checkout.css'

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, clearCart, subtotal, fetchCart } = useCart()

  // State
  const [addresses, setAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('COD') // COD, BANK_TRANSFER, MOMO, VNPAY
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [validatingCoupon, setValidatingCoupon] = useState(false)

  useEffect(() => {
    // Redirect if cart is empty
    if (!cart || cart.items?.length === 0) {
      toast.info('Giỏ hàng trống. Vui lòng thêm sản phẩm.')
      navigate('/products')
      return
    }

    const fetchAddresses = async () => {
      try {
        const res = await userApi.getAddresses()
        setAddresses(res.data || [])
        // Set default address
        const def = (res.data || []).find(a => a.isDefault)
        if (def) setSelectedAddressId(def.id)
        else if (res.data?.length > 0) setSelectedAddressId(res.data[0].id)
      } catch {
        toast.error('Lỗi tải danh sách địa chỉ nhận hàng')
      }
    }
    fetchAddresses()
  }, [cart, navigate])

  const handleApplyCoupon = async (e) => {
    e.preventDefault()
    if (!couponCode.trim()) return
    setValidatingCoupon(true)
    try {
      const res = await cartApi.validateCoupon(couponCode.trim().toUpperCase(), subtotal)
      // res.data is expected to be CouponResponse or discount info
      const couponData = res.data
      setAppliedCoupon(couponData)

      // Calculate discount amount based on response or formula
      let discount = 0
      if (couponData.discountType === 'PERCENTAGE') {
        discount = Math.min((subtotal * couponData.discountValue) / 100, couponData.maxDiscount || 9999999)
      } else {
        discount = Math.min(couponData.discountValue, subtotal)
      }

      setDiscountAmount(discount)
      toast.success('Áp dụng mã giảm giá thành công!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Mã giảm giá không hợp lệ hoặc không đủ điều kiện áp dụng')
      setAppliedCoupon(null)
      setDiscountAmount(0)
    } finally {
      setValidatingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setDiscountAmount(0)
    setCouponCode('')
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Vui lòng chọn địa chỉ nhận hàng. Nếu chưa có, hãy thêm địa chỉ trong phần tài khoản.')
      return
    }
    setLoading(true)
    try {
      const orderPayload = {
        addressId: selectedAddressId,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        note: note.trim(),
        paymentMethod: paymentMethod
      }

      const res = await orderApi.create(orderPayload)
      const orderData = res.data // Contains orderCode and id

      toast.success('Đặt hàng thành công!')
      // Clear local cart
      await clearCart()

      // Redirect to Order Detail / Payment simulation view
      navigate(`/orders/${orderData.orderCode}`, { state: { justPlaced: true, paymentMethod } })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi tạo đơn hàng')
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const shippingFee = subtotal > 300000 ? 0 : 30000
  const finalTotal = subtotal + shippingFee - discountAmount

  return (
    <div className="checkout-page container">
      <h1 className="checkout-title">Tiến Hành Thanh Toán</h1>

      <div className="checkout-grid">
        {/* Checkout Forms (Address & Payment) */}
        <div className="checkout-main-forms">
          {/* Address Box */}
          <div className="checkout-card">
            <div className="checkout-card-header">
              <FiMapPin className="header-icon" />
              <h2>Địa Chỉ Nhận Hàng</h2>
            </div>

            {addresses.length > 0 ? (
              <div className="checkout-address-list">
                {addresses.map((addr) => (
                  <label key={addr.id} className={`checkout-address-label ${selectedAddressId === addr.id ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="selectedAddress"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="address-radio"
                    />
                    <div className="address-details">
                      <div className="name-phone">
                        <strong>{addr.fullName}</strong>
                        <span>({addr.phone})</span>
                        {addr.isDefault && <span className="default-tag">Mặc định</span>}
                      </div>
                      <p>{addr.street}, {addr.ward}, {addr.district}, {addr.province}</p>
                    </div>
                  </label>
                ))}
                <Link to="/account" className="btn btn-outline btn-sm mt-3 w-fit-content">
                  + Quản lý sổ địa chỉ
                </Link>
              </div>
            ) : (
              <div className="empty-address-state">
                <p>Bạn chưa thiết lập địa chỉ giao hàng nào.</p>
                <Link to="/account" className="btn btn-primary btn-sm">
                  Thêm địa chỉ ngay
                </Link>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="checkout-card mt-4">
            <div className="checkout-card-header">
              <FiCreditCard className="header-icon" />
              <h2>Phương Thức Thanh Toán</h2>
            </div>

            <div className="payment-options">
              {[
                { id: 'COD', label: 'Thanh toán khi nhận hàng (COD)', icon: '💵' },
                { id: 'MOMO', label: 'Ví Momo (Giả lập)', icon: '🌸' },
                { id: 'BANK_TRANSFER', label: 'Chuyển khoản ngân hàng (Giả lập)', icon: '🏦' },
                { id: 'VNPAY', label: 'Cổng VNPAY (Giả lập)', icon: '💳' }
              ].map((opt) => (
                <label key={opt.id} className={`payment-option-label ${paymentMethod === opt.id ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id)}
                  />
                  <span className="payment-icon">{opt.icon}</span>
                  <span className="payment-text">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Note */}
          <div className="checkout-card mt-4">
            <div className="form-group">
              <label htmlFor="note"><strong>Ghi chú đơn hàng (tuỳ chọn)</strong></label>
              <textarea
                id="note"
                rows="3"
                placeholder="Ví dụ: Giao giờ hành chính, viết chữ lên bánh kem..."
                value={note}
                onChange={e => setNote(e.target.value)}
                className="form-textarea mt-2"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="checkout-summary-sidebar">
          <div className="checkout-card">
            <h2>Tóm Tắt Đơn Hàng</h2>

            {/* Product list */}
            <div className="summary-items-list mt-3">
              {cart?.items?.map((item) => (
                <div key={item.id} className="summary-item">
                  <span className="item-name-qty">
                    <strong>{item.productName}</strong> x {item.quantity}
                  </span>
                  <span className="item-price">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="divider my-4"></div>

            {/* Coupon input */}
            <form onSubmit={handleApplyCoupon} className="coupon-form">
              <div className="input-with-icon">
                <FiPercent className="input-icon" />
                <input
                  type="text"
                  placeholder="MÃ GIẢM GIÁ"
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value)}
                  disabled={!!appliedCoupon}
                  className="form-input"
                />
              </div>
              {appliedCoupon ? (
                <button type="button" onClick={handleRemoveCoupon} className="btn btn-danger coupon-btn" title="Hủy mã">
                  <FiTrash />
                </button>
              ) : (
                <button type="submit" disabled={validatingCoupon} className="btn btn-primary coupon-btn">
                  Áp dụng
                </button>
              )}
            </form>

            {appliedCoupon && (
              <p className="applied-coupon-text mt-2 text-success">
                Đã áp dụng mã <strong>{appliedCoupon.code}</strong> (giảm {formatPrice(discountAmount)})
              </p>
            )}

            <div className="divider my-4"></div>

            {/* Financial Details */}
            <div className="totals-recap">
              <div className="recap-row">
                <span>Tạm tính:</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="recap-row">
                <span>Phí vận chuyển:</span>
                <span>{shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="recap-row text-success">
                  <span>Giảm giá:</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="recap-row total-row mt-3">
                <span>Tổng cộng:</span>
                <span className="grand-total">{formatPrice(finalTotal)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="btn btn-primary w-100 mt-4 place-order-btn"
            >
              {loading ? 'Đang tạo đơn hàng...' : 'ĐẶT HÀNG NGAY'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
