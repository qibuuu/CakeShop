import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { adminApi } from '../../api'
import { FiCheck, FiTrash2 } from 'react-icons/fi'
import { toast } from 'react-toastify'
import './AdminReviews.css'

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  const fetchReviews = async () => {
    setLoading(true)
    try {
      const res = await adminApi.getReviews({ page, size: 10 })
      if (res.data && res.data.content) {
        setReviews(res.data.content)
        setTotalPages(res.data.totalPages || 1)
      } else if (Array.isArray(res.data)) {
        setReviews(res.data)
        setTotalPages(1)
      }
    } catch {
      toast.error('Lỗi tải danh sách đánh giá')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [page])

  const handleApprove = async (id) => {
    try {
      await adminApi.approveReview(id)
      toast.success('Đã duyệt đánh giá của khách hàng!')
      fetchReviews()
    } catch {
      toast.error('Lỗi khi duyệt đánh giá')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xoá đánh giá này không?')) return
    try {
      await adminApi.deleteReview(id)
      toast.success('Đã xoá đánh giá thành công')
      fetchReviews()
    } catch {
      toast.error('Lỗi khi xoá đánh giá')
    }
  }

  return (
    <AdminLayout>
      <div className="admin-reviews-view">
        <div className="view-header">
          <h1>Quản Lý Đánh Giá (Reviews)</h1>
          <p>Kiểm duyệt các đánh giá và nhận xét sản phẩm bánh ngọt từ khách mua hàng</p>
        </div>

        {loading ? (
          <div className="loading-spinner-container"><div className="spinner"></div></div>
        ) : (
          <div className="admin-table-card">
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Khách hàng</th>
                    <th>Sản phẩm</th>
                    <th>Điểm số</th>
                    <th>Nội dung nhận xét</th>
                    <th>Trạng thái</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((rev) => (
                    <tr key={rev.id}>
                      <td>
                        <div className="user-cell">
                          <strong>{rev.userName || 'Khách mua hàng'}</strong>
                          <span>{rev.userEmail}</span>
                        </div>
                      </td>
                      <td>
                        <strong>{rev.productName || 'Món bánh'}</strong>
                      </td>
                      <td>
                        <span className="rating-stars-cell">
                          {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                        </span>
                      </td>
                      <td>
                        <p className="comment-text-cell">{rev.comment}</p>
                      </td>
                      <td>
                        <span className={`status-badge-mini ${rev.approved ? 'delivered' : 'pending'}`}>
                          {rev.approved ? 'Đã duyệt' : 'Chờ duyệt'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          {!rev.approved && (
                            <button
                              onClick={() => handleApprove(rev.id)}
                              className="btn-icon text-success"
                              title="Duyệt đánh giá"
                            >
                              <FiCheck size={20} />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(rev.id)}
                            className="btn-icon text-danger"
                            title="Xoá vi phạm"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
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
