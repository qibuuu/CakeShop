import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { adminApi } from '../../api'
import { FiPlus, FiTag, FiToggleLeft, FiToggleRight } from 'react-icons/fi'
import { toast } from 'react-toastify'
import './AdminCoupons.css'

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)

  // Form state
  const [code, setCode] = useState('')
  const [discountType, setDiscountType] = useState('PERCENTAGE') // PERCENTAGE, FIXED
  const [discountValue, setDiscountValue] = useState('')
  const [minOrderValue, setMinOrderValue] = useState('')
  const [maxDiscount, setMaxDiscount] = useState('')
  const [usageLimit, setUsageLimit] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const res = await adminApi.getCoupons({ size: 100 })
      setCoupons(res.data?.content || res.data || [])
    } catch {
      toast.error('Lỗi tải mã giảm giá')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCoupons()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!code.trim() || !discountValue || !usageLimit || !startDate || !endDate) {
      toast.error('Vui lòng điền đủ các trường bắt buộc (*)')
      return
    }

    setSaving(true)
    const payload = {
      code: code.trim().toUpperCase(),
      discountType,
      discountValue: parseFloat(discountValue),
      minOrderValue: minOrderValue ? parseFloat(minOrderValue) : 0,
      maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
      usageLimit: parseInt(usageLimit),
      startDate,
      endDate,
      active: true
    }

    try {
      await adminApi.createCoupon(payload)
      toast.success('Tạo mã giảm giá thành công!')
      // Reset form
      setCode('')
      setDiscountValue('')
      setMinOrderValue('')
      setMaxDiscount('')
      setUsageLimit('')
      setStartDate('')
      setEndDate('')
      fetchCoupons()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi tạo mã giảm giá')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (id) => {
    try {
      await adminApi.toggleCoupon(id)
      toast.success('Cập nhật trạng thái Coupon thành công')
      fetchCoupons()
    } catch {
      toast.error('Lỗi cập nhật Coupon')
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  return (
    <AdminLayout>
      <div className="admin-coupons-view">
        <div className="view-header">
          <h1>Quản Lý Mã Giảm Giá (Coupons)</h1>
          <p>Tạo các chương trình khuyến mãi giảm giá cho khách hàng khi đặt bánh</p>
        </div>

        <div className="coupons-split-layout">
          {/* Form Side */}
          <div className="coupon-form-side">
            <div className="admin-form-card">
              <h3>Tạo Coupon Mới</h3>
              <form onSubmit={handleSubmit} className="coupon-form-box mt-3">
                <div className="form-group">
                  <label>Mã giảm giá *</label>
                  <input
                    type="text"
                    placeholder="MÃ GIẢM GIÁ (VD: SALE10)"
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    className="form-input text-uppercase"
                    required
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Loại giảm giá *</label>
                    <select value={discountType} onChange={e => setDiscountType(e.target.value)} className="form-select">
                      <option value="PERCENTAGE">Phần trăm (%)</option>
                      <option value="FIXED">Giá trị cố định (VND)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Giá trị giảm *</label>
                    <input
                      type="number"
                      placeholder="Nhập số..."
                      value={discountValue}
                      onChange={e => setDiscountValue(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Hạn mức tối đa</label>
                    <input
                      type="number"
                      placeholder="Giảm tối đa (đối với %)"
                      value={maxDiscount}
                      onChange={e => setMaxDiscount(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>Đơn tối thiểu *</label>
                    <input
                      type="number"
                      placeholder="Đơn hàng tối thiểu"
                      value={minOrderValue}
                      onChange={e => setMinOrderValue(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Số lượng mã khả dụng *</label>
                  <input
                    type="number"
                    placeholder="Giới hạn sử dụng (Lượt)"
                    value={usageLimit}
                    onChange={e => setUsageLimit(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Ngày bắt đầu *</label>
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="form-input" required />
                  </div>
                  <div className="form-group">
                    <label>Ngày kết thúc *</label>
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="form-input" required />
                  </div>
                </div>

                <button type="submit" disabled={saving} className="btn btn-primary w-100 mt-2">
                  {saving ? 'Đang tạo...' : 'Tạo Coupon'}
                </button>
              </form>
            </div>
          </div>

          {/* List Side */}
          <div className="coupon-list-side">
            {loading ? (
              <div className="loading-spinner-container"><div className="spinner"></div></div>
            ) : (
              <div className="admin-table-card">
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Mã</th>
                        <th>Giảm giá</th>
                        <th>Đơn tối thiểu</th>
                        <th>Số lượng dùng</th>
                        <th>Thời Hạn</th>
                        <th>Kích Hoạt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {coupons.map((c) => (
                        <tr key={c.id}>
                          <td><strong><code>{c.code}</code></strong></td>
                          <td>
                            {c.discountType === 'PERCENTAGE'
                              ? `${c.discountValue}% (Tối đa ${formatPrice(c.maxDiscount || 0)})`
                              : formatPrice(c.discountValue)
                            }
                          </td>
                          <td>{formatPrice(c.minOrderValue)}</td>
                          <td>
                            <span>{c.usedCount || 0} / {c.usageLimit}</span>
                          </td>
                          <td>
                            <div className="time-column">
                              <span>BĐ: {new Date(c.startDate).toLocaleDateString('vi-VN')}</span>
                              <span>KT: {new Date(c.endDate).toLocaleDateString('vi-VN')}</span>
                            </div>
                          </td>
                          <td>
                            <button
                              onClick={() => handleToggleActive(c.id)}
                              className="btn-icon"
                              title={c.active ? 'Tắt Coupon' : 'Bật Coupon'}
                            >
                              {c.active ? (
                                <FiToggleRight size={26} className="text-success" />
                              ) : (
                                <FiToggleLeft size={26} className="text-neutral" />
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
