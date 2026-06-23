import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderApi } from '../api'
import { FiEye, FiClock, FiCheck, FiTruck, FiX } from 'react-icons/fi'
import { toast } from 'react-toastify'
import './Orders.css'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const res = await orderApi.getMyOrders({ page, size: 8 })
      if (res.data && res.data.content) {
        setOrders(res.data.content)
        setTotalPages(res.data.totalPages || 1)
      } else if (Array.isArray(res.data)) {
        setOrders(res.data)
        setTotalPages(1)
      }
    } catch {
      toast.error('Lỗi tải danh sách đơn hàng')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [page])

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="status-badge pending"><FiClock /> Chờ xử lý</span>
      case 'CONFIRMED':
        return <span className="status-badge confirmed"><FiCheck /> Đã xác nhận</span>
      case 'PREPARING':
        return <span className="status-badge preparing">🎂 Đang làm bánh</span>
      case 'SHIPPING':
        return <span className="status-badge shipping"><FiTruck /> Đang giao</span>
      case 'DELIVERED':
        return <span className="status-badge delivered"><FiCheck /> Đã giao</span>
      case 'CANCELLED':
        return <span className="status-badge cancelled"><FiX /> Đã huỷ</span>
      default:
        return <span className="status-badge">{status}</span>
    }
  }

  return (
    <div className="orders-page container">
      <h1 className="orders-title">Lịch Sử Đơn Hàng</h1>
      <p className="orders-subtitle">Theo dõi trạng thái đơn đặt bánh ngọt của bạn</p>

      {loading ? (
        <div className="loading-spinner-container">
          <div className="spinner"></div>
        </div>
      ) : orders.length > 0 ? (
        <div className="orders-table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Mã Đơn Hàng</th>
                <th>Ngày Đặt</th>
                <th>Sản Phẩm</th>
                <th>Tổng Cộng</th>
                <th>Trạng Thái</th>
                <th>Hành Động</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.orderCode}</strong></td>
                  <td>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td>
                  <td className="products-cell">
                    <span className="products-summary">
                      {order.items?.map(i => `${i.productName} (x${i.quantity})`)?.join(', ') || 'Chi tiết đơn hàng'}
                    </span>
                  </td>
                  <td><span className="order-total-price">{formatPrice(order.totalAmount)}</span></td>
                  <td>{getStatusBadge(order.status)}</td>
                  <td>
                    <Link to={`/orders/${order.orderCode}`} className="btn btn-outline btn-sm flex-center gap-1">
                      <FiEye /> Chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination-container mt-4">
              <button
                className="pagination-btn"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                Trước
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  className={`pagination-btn ${page === idx ? 'active' : ''}`}
                  onClick={() => setPage(idx)}
                >
                  {idx + 1}
                </button>
              ))}
              <button
                className="pagination-btn"
                disabled={page === totalPages - 1}
                onClick={() => setPage(page + 1)}
              >
                Sau
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="empty-orders">
          <span className="empty-icon">📦</span>
          <h3>Chưa có đơn hàng nào</h3>
          <p>Bạn chưa đặt chiếc bánh ngọt nào tại tiệm bánh.</p>
          <Link to="/products" className="btn btn-primary mt-3">
            Mua bánh ngay
          </Link>
        </div>
      )}
    </div>
  )
}
