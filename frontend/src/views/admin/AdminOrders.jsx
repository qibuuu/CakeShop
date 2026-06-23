import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { adminApi } from '../../api'
import { FiSliders, FiClock, FiCheck, FiTruck, FiX } from 'react-icons/fi'
import { toast } from 'react-toastify'
import './AdminOrders.css'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  // Status edit inline state
  const [updatingOrderId, setUpdatingOrderId] = useState(null)
  const [newStatus, setNewStatus] = useState('')
  const [internalNote, setInternalNote] = useState('')
  const [submittingStatus, setSubmittingStatus] = useState(false)

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const res = await adminApi.getAllOrders({
        page,
        size: 10,
        status: statusFilter || undefined
      })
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
  }, [page, statusFilter])

  const handleUpdateStatusSubmit = async (orderCode) => {
    if (!newStatus) return
    setSubmittingStatus(true)
    try {
      await adminApi.updateOrderStatus(orderCode, newStatus, internalNote.trim() || null)
      toast.success(`Cập nhật trạng thái đơn ${orderCode} thành công!`)
      setUpdatingOrderId(null)
      setInternalNote('')
      fetchOrders()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật trạng thái đơn hàng')
    } finally {
      setSubmittingStatus(false)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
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

  const getStatusBadge = (status) => {
    return <span className={`status-badge-mini ${status.toLowerCase()}`}>{getStatusLabel(status)}</span>
  }

  return (
    <AdminLayout>
      <div className="admin-orders-view">
        <div className="view-header-row">
          <div>
            <h1>Quản Lý Đơn Hàng</h1>
            <p>Xử lý trạng thái giao nhận bánh ngọt và lập lịch làm bánh</p>
          </div>

          <div className="toolbar-filter">
            <FiSliders />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(0) }}
              className="form-select"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="PENDING">Chờ xử lý (Pending)</option>
              <option value="CONFIRMED">Đã xác nhận (Confirmed)</option>
              <option value="PREPARING">Đang làm bánh (Preparing)</option>
              <option value="SHIPPING">Đang giao hàng (Shipping)</option>
              <option value="DELIVERED">Đã giao hàng (Delivered)</option>
              <option value="CANCELLED">Đã huỷ (Cancelled)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner-container"><div className="spinner"></div></div>
        ) : (
          <div className="admin-table-card">
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Mã Đơn</th>
                    <th>Khách Hàng</th>
                    <th>Sản Phẩm</th>
                    <th>Tổng Tiền</th>
                    <th>Trạng Thái</th>
                    <th>Cập nhật nhanh trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td><strong>{order.orderCode}</strong></td>
                      <td>
                        <div className="customer-cell">
                          <strong>{order.shippingAddress?.fullName || 'Khách hàng'}</strong>
                          <span>{order.shippingAddress?.phone}</span>
                        </div>
                      </td>
                      <td className="products-cell">
                        <span className="products-summary" title={order.items?.map(i => `${i.productName} (x${i.quantity})`)?.join(', ')}>
                          {order.items?.map(i => `${i.productName} (x${i.quantity})`)?.join(', ') || 'Chi tiết đơn'}
                        </span>
                      </td>
                      <td><strong>{formatPrice(order.totalAmount)}</strong></td>
                      <td>{getStatusBadge(order.status)}</td>
                      <td>
                        {updatingOrderId === order.id ? (
                          <div className="order-status-update-form">
                            <select
                              value={newStatus}
                              onChange={(e) => setNewStatus(e.target.value)}
                              className="form-select status-inline-select"
                            >
                              <option value="">-- Trạng thái mới --</option>
                              <option value="PENDING">Chờ xử lý</option>
                              <option value="CONFIRMED">Xác nhận đơn</option>
                              <option value="PREPARING">Chuẩn bị bánh</option>
                              <option value="SHIPPING">Giao hàng</option>
                              <option value="DELIVERED">Đã giao</option>
                              <option value="CANCELLED">Huỷ đơn</option>
                            </select>
                            <input
                              type="text"
                              placeholder="Ghi chú cập nhật..."
                              value={internalNote}
                              onChange={(e) => setInternalNote(e.target.value)}
                              className="form-input note-inline-input"
                            />
                            <button
                              onClick={() => handleUpdateStatusSubmit(order.orderCode)}
                              disabled={submittingStatus}
                              className="btn btn-primary btn-xs"
                            >
                              Lưu
                            </button>
                            <button onClick={() => setUpdatingOrderId(null)} className="btn btn-outline btn-xs">Huỷ</button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setUpdatingOrderId(order.id); setNewStatus(order.status) }}
                            className="btn btn-outline btn-xs"
                          >
                            Cập nhật trạng thái
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination-container py-3">
                <button className="pagination-btn" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  Trước
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button key={idx} className={`pagination-btn ${page === idx ? 'active' : ''}`} onClick={() => setPage(idx)}>
                    {idx + 1}
                  </button>
                ))}
                <button className="pagination-btn" disabled={page === totalPages - 1} onClick={() => setPage(page + 1)}>
                  Sau
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
