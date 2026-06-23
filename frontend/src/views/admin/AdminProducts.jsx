import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { adminApi, categoryApi } from '../../api'
import { FiPlus, FiEdit2, FiTrash2, FiRefreshCw } from 'react-icons/fi'
import { toast } from 'react-toastify'
import './AdminProducts.css'

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  // Form state
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [discountPrice, setDiscountPrice] = useState('')
  const [stockQuantity, setStockQuantity] = useState(0)
  const [categoryId, setCategoryId] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [description, setDescription] = useState('')
  const [featured, setFeatured] = useState(false)
  const [active, setActive] = useState(true)
  const [saving, setSaving] = useState(false)

  // Stock update inline helper state
  const [updatingStockId, setUpdatingStockId] = useState(null)
  const [tempStock, setTempStock] = useState('')

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await adminApi.getProducts({ size: 100 })
      setProducts(res.data?.content || res.data || [])
    } catch {
      toast.error('Lỗi tải danh sách sản phẩm')
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await categoryApi.getAll()
      setCategories(res.data || [])
    } catch {
      toast.error('Lỗi tải danh sách danh mục')
    }
  }

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [])

  const handleOpenCreateModal = () => {
    setEditingProduct(null)
    setName('')
    setPrice('')
    setDiscountPrice('')
    setStockQuantity(10)
    setCategoryId(categories[0]?.id || '')
    setThumbnailUrl('')
    setDescription('')
    setFeatured(false)
    setActive(true)
    setShowModal(true)
  }

  const handleOpenEditModal = (prod) => {
    setEditingProduct(prod)
    setName(prod.name)
    setPrice(prod.price)
    setDiscountPrice(prod.discountPrice || '')
    setStockQuantity(prod.stockQuantity)
    setCategoryId(prod.categoryId || '')
    setThumbnailUrl(prod.thumbnailUrl || '')
    setDescription(prod.description || '')
    setFeatured(prod.featured || false)
    setActive(prod.active !== false)
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim() || !price || !categoryId) {
      toast.error('Vui lòng nhập các thông tin bắt buộc')
      return
    }

    setSaving(true)
    const payload = {
      name: name.trim(),
      price: parseFloat(price),
      discountPrice: discountPrice ? parseFloat(discountPrice) : null,
      stockQuantity: parseInt(stockQuantity),
      categoryId: parseInt(categoryId),
      thumbnailUrl: thumbnailUrl.trim() || null,
      description: description.trim() || null,
      featured,
      active
    }

    try {
      if (editingProduct) {
        await adminApi.updateProduct(editingProduct.id, payload)
        toast.success('Cập nhật sản phẩm thành công!')
      } else {
        await adminApi.createProduct(payload)
        toast.success('Thêm sản phẩm mới thành công!')
      }
      setShowModal(false)
      fetchProducts()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi lưu sản phẩm')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có muốn xoá (ngừng kinh doanh) sản phẩm này không?')) return
    try {
      await adminApi.deleteProduct(id)
      toast.success('Đã ngưng kinh doanh sản phẩm thành công!')
      fetchProducts()
    } catch {
      toast.error('Lỗi khi xoá sản phẩm')
    }
  }

  const handleUpdateStockInline = async (id) => {
    const qty = parseInt(tempStock)
    if (isNaN(qty) || qty < 0) {
      toast.error('Số lượng tồn kho không hợp lệ')
      return
    }
    try {
      await adminApi.updateStock(id, qty)
      toast.success('Cập nhật tồn kho thành công!')
      setUpdatingStockId(null)
      fetchProducts()
    } catch {
      toast.error('Lỗi cập nhật tồn kho')
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
  }

  return (
    <AdminLayout>
      <div className="admin-products-view">
        <div className="view-header-row">
          <div>
            <h1>Quản Lý Sản Phẩm</h1>
            <p>Quản lý danh sách các loại bánh đang bán và kiểm soát tồn kho</p>
          </div>
          <button onClick={handleOpenCreateModal} className="btn btn-primary flex-center gap-1">
            <FiPlus /> Thêm Bánh Mới
          </button>
        </div>

        {loading ? (
          <div className="loading-spinner-container"><div className="spinner"></div></div>
        ) : (
          <div className="admin-table-card">
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ảnh</th>
                    <th>Tên Bánh</th>
                    <th>Danh Mục</th>
                    <th>Giá Bán</th>
                    <th>Tồn Kho</th>
                    <th>Nổi bật</th>
                    <th>Trạng thái</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        <img
                          src={prod.thumbnailUrl || '/placeholder-cake.jpg'}
                          alt={prod.name}
                          className="table-thumbnail"
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=100' }}
                        />
                      </td>
                      <td>
                        <strong>{prod.name}</strong>
                      </td>
                      <td>{prod.categoryName || 'Bánh ngọt'}</td>
                      <td>
                        {prod.discountPrice ? (
                          <div className="table-price">
                            <span className="current">{formatPrice(prod.discountPrice)}</span>
                            <span className="old">{formatPrice(prod.price)}</span>
                          </div>
                        ) : (
                          <span>{formatPrice(prod.price)}</span>
                        )}
                      </td>
                      <td>
                        {updatingStockId === prod.id ? (
                          <div className="stock-update-form">
                            <input
                              type="number"
                              value={tempStock}
                              onChange={(e) => setTempStock(e.target.value)}
                              className="form-input stock-inline-input"
                            />
                            <button onClick={() => handleUpdateStockInline(prod.id)} className="btn btn-primary btn-xs">Lưu</button>
                            <button onClick={() => setUpdatingStockId(null)} className="btn btn-outline btn-xs">Huỷ</button>
                          </div>
                        ) : (
                          <div className="stock-display">
                            <span>{prod.stockQuantity} bánh</span>
                            <button
                              onClick={() => { setUpdatingStockId(prod.id); setTempStock(prod.stockQuantity) }}
                              className="btn-icon btn-xs text-primary"
                              title="Cập nhật tồn kho"
                            >
                              <FiRefreshCw />
                            </button>
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`status-badge-mini ${prod.featured ? 'delivered' : 'pending'}`}>
                          {prod.featured ? 'Có' : 'Không'}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge-mini ${prod.active !== false ? 'delivered' : 'cancelled'}`}>
                          {prod.active !== false ? 'Đang bán' : 'Ẩn'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            onClick={() => handleOpenEditModal(prod)}
                            className="btn-icon text-primary"
                            title="Chỉnh sửa"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            onClick={() => handleDelete(prod.id)}
                            className="btn-icon text-danger"
                            title="Ngưng bán"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal Create/Edit Product */}
        {showModal && (
          <div className="admin-modal-overlay">
            <div className="admin-modal-card">
              <div className="modal-header">
                <h2>{editingProduct ? 'Sửa Sản Phẩm' : 'Thêm Bánh Mới'}</h2>
                <button onClick={() => setShowModal(false)} className="btn-close-modal">×</button>
              </div>
              <form onSubmit={handleSubmit} className="admin-modal-form">
                <div className="form-group">
                  <label>Tên bánh ngọt *</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} className="form-input" required />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Giá bán gốc *</label>
                    <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="form-input" required />
                  </div>
                  <div className="form-group">
                    <label>Giá khuyến mãi (tuỳ chọn)</label>
                    <input type="number" value={discountPrice} onChange={e => setDiscountPrice(e.target.value)} className="form-input" />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Tồn kho hiện tại *</label>
                    <input type="number" value={stockQuantity} onChange={e => setStockQuantity(e.target.value)} className="form-input" required />
                  </div>
                  <div className="form-group">
                    <label>Danh mục *</label>
                    <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-select" required>
                      <option value="">Chọn danh mục...</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Link ảnh sản phẩm</label>
                  <input type="text" placeholder="https://images.unsplash.com/..." value={thumbnailUrl} onChange={e => setThumbnailUrl(e.target.value)} className="form-input" />
                </div>

                <div className="form-group">
                  <label>Mô tả chi tiết bánh</label>
                  <textarea rows="3" value={description} onChange={e => setDescription(e.target.value)} className="form-textarea"></textarea>
                </div>

                <div className="form-row-2 border-top pt-3">
                  <div className="form-checkbox">
                    <input type="checkbox" id="featured" checked={featured} onChange={e => setFeatured(e.target.checked)} />
                    <label htmlFor="featured">Đặt làm sản phẩm nổi bật</label>
                  </div>
                  <div className="form-checkbox">
                    <input type="checkbox" id="active" checked={active} onChange={e => setActive(e.target.checked)} />
                    <label htmlFor="active">Hiển thị bán trên web</label>
                  </div>
                </div>

                <div className="form-actions mt-4 pt-3 border-top">
                  <button type="submit" disabled={saving} className="btn btn-primary">
                    {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
                  </button>
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">
                    Hủy
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
