import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { categoryApi, adminApi } from '../../api'
import { FiPlus, FiEdit2 } from 'react-icons/fi'
import { toast } from 'react-toastify'
import './AdminCategories.css'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingCat, setEditingCat] = useState(null)

  // Form fields
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const res = await categoryApi.getAll()
      setCategories(res.data || [])
    } catch {
      toast.error('Lỗi tải danh mục')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Vui lòng nhập tên danh mục')
      return
    }
    setSaving(true)
    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      imageUrl: imageUrl.trim() || null
    }

    try {
      if (editingCat) {
        await adminApi.updateCategory(editingCat.id, payload)
        toast.success('Cập nhật danh mục thành công!')
      } else {
        await adminApi.createCategory(payload)
        toast.success('Tạo danh mục mới thành công!')
      }
      // Reset form
      setName('')
      setDescription('')
      setImageUrl('')
      setEditingCat(null)
      fetchCategories()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi lưu danh mục')
    } finally {
      setSaving(false)
    }
  }

  const handleStartEdit = (cat) => {
    setEditingCat(cat)
    setName(cat.name)
    setDescription(cat.description || '')
    setImageUrl(cat.imageUrl || '')
  }

  const handleCancelEdit = () => {
    setEditingCat(null)
    setName('')
    setDescription('')
    setImageUrl('')
  }

  return (
    <AdminLayout>
      <div className="admin-categories-view">
        <div className="view-header">
          <h1>Quản Lý Danh Mục Bánh</h1>
          <p>Tạo và chỉnh sửa các phân loại bánh ngọt của cửa hàng</p>
        </div>

        <div className="categories-split-layout">
          {/* Form Side */}
          <div className="category-form-side">
            <div className="admin-form-card">
              <h3>{editingCat ? 'Cập nhật danh mục' : 'Thêm danh mục mới'}</h3>
              <form onSubmit={handleSubmit} className="category-inline-form mt-3">
                <div className="form-group">
                  <label>Tên danh mục *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Mô tả ngắn</label>
                  <textarea
                    rows="3"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="form-textarea"
                  ></textarea>
                </div>

                <div className="form-group">
                  <label>Link hình đại diện</label>
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/..."
                    value={imageUrl}
                    onChange={e => setImageUrl(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-actions mt-3">
                  <button type="submit" disabled={saving} className="btn btn-primary w-100">
                    {saving ? 'Đang lưu...' : editingCat ? 'Cập nhật' : 'Tạo danh mục'}
                  </button>
                  {editingCat && (
                    <button type="button" onClick={handleCancelEdit} className="btn btn-outline w-100 mt-2">
                      Huỷ bỏ
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Listing Side */}
          <div className="category-list-side">
            {loading ? (
              <div className="loading-spinner-container"><div className="spinner"></div></div>
            ) : (
              <div className="admin-table-card">
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Ảnh</th>
                        <th>Tên Danh Mục</th>
                        <th>Mã Slug</th>
                        <th>Hành Động</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat) => (
                        <tr key={cat.id}>
                          <td>
                            <img
                              src={cat.imageUrl || 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=100'}
                              alt={cat.name}
                              className="table-thumbnail"
                              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=100' }}
                            />
                          </td>
                          <td>
                            <strong>{cat.name}</strong>
                            <p className="table-desc-text">{cat.description || 'Chưa có mô tả'}</p>
                          </td>
                          <td><code>{cat.slug}</code></td>
                          <td>
                            <button
                              onClick={() => handleStartEdit(cat)}
                              className="btn-icon text-primary"
                              title="Sửa danh mục"
                            >
                              <FiEdit2 />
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
