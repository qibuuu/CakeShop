import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { orderApi, paymentApi } from '../api'
import { FiClock, FiCheck, FiTruck, FiX, FiArrowLeft, FiCreditCard } from 'react-icons/fi'
import { toast } from 'react-toastify'
import axios from 'axios'
import './OrderDetail.css'

export default function OrderDetail() {
  const { code } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  // State
  const [order, setOrder] = useState(null)
  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [processingPayment, setProcessingPayment] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const fetchOrderDetails = async () => {
    try {
      const res = await orderApi.getByCode(code)
      setOrder(res.data)

      // Fetch payment info if exists
      if (res.data.id) {
        try {
          const payRes = await paymentApi.getStatus(res.data.id)
          setPayment(payRes.data)
        } catch {
          setPayment(null)
        }
      }
    } catch {
      toast.error('Không tìm thấy thông tin đơn hàng này!')
      navigate('/orders')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrderDetails()
  }, [code])

  // Automatically trigger payment modal if redirected from checkout with online payment
  useEffect(() => {
    if (location.state?.justPlaced && location.state?.paymentMethod !== 'COD' && order && payment?.status === 'PENDING') {
      setShowPaymentModal(true)
    }
  }, [order, payment, location.state])

  const handleCancelOrder = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn huỷ đơn hàng này?')) return
    setCancelling(true)
    try {
      await orderApi.cancel(code)
      toast.success('Huỷ đơn hàng thành công')
      fetchOrderDetails()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể huỷ đơn hàng vào lúc này')
    } finally {
      setCancelling(false)
    }
  }

  const handleSimulatePayment = async (status) => {
    setProcessingPayment(true)
    try {
      // 1. Call payments initiate to retrieve payment info
      const initRes = await paymentApi.initiate(order.id, location.state?.paymentMethod || payment?.paymentMethod || 'MOMO')
      const paymentData = initRes.data

      // 2. Call the mock gateway callback endpoint on the backend
      // Backend payment callback URL: /api/payments/callback/{method}
      const callbackMethod = (payment?.paymentMethod || location.state?.paymentMethod || 'MOMO').toLowerCase()

      // The callback expects to update status based on transaction
      // Let's call /api/payments/callback/{method} with mock response payload
      await axios.post(`/api/payments/callback/${callbackMethod}`, {
        transactionId: paymentData.transactionId || 'MOCK-TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
        status: status, // SUCCESS or FAILED
        orderId: order.id
      })

      if (status === 'SUCCESS') {
        toast.success('Giả lập thanh toán THÀNH CÔNG!')
      } else {
        toast.error('Giả lập thanh toán THẤT BẠI!')
      }

      setShowPaymentModal(false)
      fetchOrderDetails()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi giả lập thanh toán')
    } finally {
      setProcessingPayment(false)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const getOrderStatusClass = (status) => {
    return status.toLowerCase()
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'PENDING': return 'Chờ xử lý'
      case 'CONFIRMED': return 'Đã xác nhận'
      case 'PREPARING': return 'Đang chuẩn bị bánh'
      case 'SHIPPING': return 'Đang vận chuyển'
      case 'DELIVERED': return 'Đã giao hàng'
      case 'CANCELLED': return 'Đã huỷ'
      default: return status
    }
  }

  if (loading) {
    return (
      <div className="loading-spinner-container">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!order) return null

  // Step tracker active index
  const statusSteps = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPING', 'DELIVERED']
  const currentStepIndex = statusSteps.indexOf(order.status)

  return (
    <div className="order-detail-page container">
      {/* Back button */}
      <button onClick={() => navigate('/orders')} className="back-link btn-back-plain">
        <FiArrowLeft /> Về lịch sử đơn hàng
      </button>

      <div className="order-detail-header-row">
        <div>
          <h1>Chi Tiết Đơn Hàng: {order.orderCode}</h1>
          <p className="order-date-text">Đặt ngày {new Date(order.createdAt).toLocaleString('vi-VN')}</p>
        </div>

        {order.status === 'PENDING' && (
          <button
            onClick={handleCancelOrder}
            disabled={cancelling}
            className="btn btn-outline btn-danger btn-sm"
          >
            {cancelling ? 'Đang huỷ...' : 'Huỷ Đơn Hàng'}
          </button>
        )}
      </div>

      {/* Tracker bar */}
      {order.status !== 'CANCELLED' && order.status !== 'REFUNDED' && (
        <div className="order-status-tracker">
          {statusSteps.map((step, idx) => (
            <div
              key={step}
              className={`tracker-step ${idx <= currentStepIndex ? 'completed' : ''} ${idx === currentStepIndex ? 'current' : ''}`}
            >
              <div className="step-circle">
                {idx < currentStepIndex ? <FiCheck size={14} /> : idx + 1}
              </div>
              <span className="step-label">{getStatusLabel(step)}</span>
            </div>
          ))}
        </div>
      )}

      {order.status === 'CANCELLED' && (
        <div className="cancelled-banner">
          <FiX size={24} />
          <div>
            <h3>Đơn Hàng Đã Bị Huỷ</h3>
            <p>Đơn hàng đã được ghi nhận hủy và không tiếp tục giao hàng.</p>
          </div>
        </div>
      )}

      <div className="order-detail-grid mt-4">
        {/* Info Column */}
        <div className="order-info-column">
          {/* Order Items */}
          <div className="detail-card">
            <h3>Sản Phẩm Đã Đặt</h3>
            <div className="detail-items-list mt-3">
              {order.items?.map((item) => (
                <div key={item.id} className="detail-item">
                  <div className="item-main-details">
                    <span className="item-name"><strong>{item.productName}</strong></span>
                    <span className="item-qty">Số lượng: {item.quantity}</span>
                  </div>
                  <span className="item-price-calc">{formatPrice(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="detail-card mt-4">
            <h3>Địa Chỉ Nhận Bánh</h3>
            <div className="delivery-address-box mt-3">
              <p><strong>Người nhận:</strong> {order.shippingAddress?.fullName || 'Khách hàng'}</p>
              <p><strong>Số điện thoại:</strong> {order.shippingAddress?.phone}</p>
              <p><strong>Địa chỉ:</strong> {order.shippingAddress?.fullAddress || `${order.shippingAddress?.street || ''}, ${order.shippingAddress?.ward || ''}, ${order.shippingAddress?.district || ''}, ${order.shippingAddress?.province || ''}`}</p>
            </div>
          </div>

          {order.note && (
            <div className="detail-card mt-4">
              <h3>Ghi Chú Của Khách Hàng</h3>
              <p className="order-note-text mt-2">{order.note}</p>
            </div>
          )}
        </div>

        {/* Payment Summary Column */}
        <aside className="order-payment-column">
          <div className="detail-card">
            <h3>Tóm Tắt Thanh Toán</h3>
            <div className="payment-recap-table mt-3">
              <div className="recap-row">
                <span>Tạm tính:</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="recap-row">
                <span>Phí vận chuyển:</span>
                <span>{order.shippingFee === 0 ? 'Miễn phí' : formatPrice(order.shippingFee)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="recap-row text-success">
                  <span>Giảm giá ({order.couponCode || 'Mã giảm giá'}):</span>
                  <span>-{formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div className="recap-row grand-row mt-3">
                <span>Tổng tiền:</span>
                <span className="grand-total-amount">{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="detail-card mt-4">
            <h3>Trạng Thái Thanh Toán</h3>
            <div className="payment-status-box mt-3">
              <p><strong>Phương thức:</strong> {payment?.paymentMethod || location.state?.paymentMethod || 'COD'}</p>
              <p>
                <strong>Trạng thái: </strong>
                {payment?.status === 'SUCCESS' ? (
                  <span className="text-success font-weight-bold">Đã thanh toán</span>
                ) : payment?.status === 'FAILED' ? (
                  <span className="text-danger font-weight-bold">Thanh toán thất bại</span>
                ) : (
                  <span className="text-warning font-weight-bold">Chờ thanh toán</span>
                )}
              </p>

              {/* Pay trigger for online pending payments */}
              {payment?.status !== 'SUCCESS' && (payment?.paymentMethod || location.state?.paymentMethod) !== 'COD' && order.status !== 'CANCELLED' && (
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="btn btn-primary w-100 mt-3 flex-center gap-2"
                >
                  <FiCreditCard /> Tiến hành thanh toán
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Mock Payment Simulation Modal */}
      {showPaymentModal && (
        <div className="payment-modal-overlay">
          <div className="payment-modal-card">
            <div className="modal-header">
              <h2>Giả Lập Cổng Thanh Toán</h2>
              <button onClick={() => setShowPaymentModal(false)} className="btn-close-modal">×</button>
            </div>
            <div className="modal-body">
              <div className="mock-gateway-brand">
                <span>🏦</span>
                <h3>CAKESHOP PAYMENT GATEWAY MOCK</h3>
              </div>
              <p className="modal-desc">
                Bạn đang giả lập thanh toán cho đơn hàng <strong>{order.orderCode}</strong> số tiền{' '}
                <strong className="text-primary">{formatPrice(order.totalAmount)}</strong> qua hình thức{' '}
                <strong>{payment?.paymentMethod || location.state?.paymentMethod || 'MOMO'}</strong>.
              </p>

              <div className="simulation-buttons mt-4">
                <button
                  onClick={() => handleSimulatePayment('SUCCESS')}
                  disabled={processingPayment}
                  className="btn btn-primary w-100 simulate-success-btn"
                >
                  {processingPayment ? 'Đang xử lý...' : 'Thanh Toán Thành Công (MOCK SUCCESS)'}
                </button>

                <button
                  onClick={() => handleSimulatePayment('FAILED')}
                  disabled={processingPayment}
                  className="btn btn-outline btn-danger w-100 mt-2 simulate-fail-btn"
                >
                  {processingPayment ? 'Đang xử lý...' : 'Thanh Toán Thất Bại (MOCK FAIL)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
