import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { userApi } from '../api'
import { FiUser, FiMapPin, FiLock, FiPlus, FiTrash2, FiCheck } from 'react-icons/fi'
import { toast } from 'react-toastify'
import './Account.css'

export default function Account() {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState('profile') // profile, addresses, password

  // Profile fields state
  const [fullName, setFullName] = useState(user?.fullName || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [updatingProfile, setUpdatingProfile] = useState(false)

  // Password change state
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [updatingPassword, setUpdatingPassword] = useState(false)

  // Address book state
  const [addresses, setAddresses] = useState([])
  const [loadingAddresses, setLoadingAddresses] = useState(false)
  const [showAddressForm, setShowAddressForm] = useState(false)

  // New address form state
  const [addrName, setAddrName] = useState('')
  const [addrPhone, setAddrPhone] = useState('')
  const [province, setProvince] = useState('')
  const [district, setDistrict] = useState('')
  const [ward, setWard] = useState('')
  const [street, setStreet] = useState('')
  const [isDefault, setIsDefault] = useState(false)
  const [submittingAddress, setSubmittingAddress] = useState(false)

  const fetchAddresses = async () => {
    setLoadingAddresses(true)
    try {
      const res = await userApi.getAddresses()
      setAddresses(res.data || [])
    } catch {
      toast.error('Lỗi tải danh sách địa chỉ')
    } finally {
      setLoadingAddresses(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'addresses') {
      fetchAddresses()
    }
  }, [activeTab])

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    if (!fullName.trim() || !phone.trim()) {
      toast.error('Vui lòng điền đầy đủ các thông tin')
      return
    }
    setUpdatingProfile(true)
    try {
      await userApi.updateMe({ fullName: fullName.trim(), phone: phone.trim() })
      updateUser({ fullName: fullName.trim(), phone: phone.trim() })
      toast.success('Cập nhật thông tin cá nhân thành công!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật hồ sơ')
    } finally {
      setUpdatingProfile(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (!oldPassword || !newPassword) {
      toast.error('Vui lòng điền đủ các thông tin mật khẩu')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Xác nhận mật khẩu mới không đúng')
      return
    }
    setUpdatingPassword(true)
    try {
      await userApi.changePassword({ oldPassword, newPassword })
      toast.success('Đổi mật khẩu thành công!')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Mật khẩu cũ không chính xác')
    } finally {
      setUpdatingPassword(false)
    }
  }

  const handleAddressSubmit = async (e) => {
    e.preventDefault()
    if (!addrName.trim() || !addrPhone.trim() || !province.trim() || !district.trim() || !ward.trim() || !street.trim()) {
      toast.error('Vui lòng điền đầy đủ địa chỉ giao hàng')
      return
    }
    setSubmittingAddress(true)
    try {
      await userApi.addAddress({
        fullName: addrName.trim(),
        phone: addrPhone.trim(),
        province: province.trim(),
        district: district.trim(),
        ward: ward.trim(),
        street: street.trim(),
        isDefault
      })
      toast.success('Thêm địa chỉ mới thành công!')
      setShowAddressForm(false)
      // Reset form
      setAddrName('')
      setAddrPhone('')
      setProvince('')
      setDistrict('')
      setWard('')
      setStreet('')
      setIsDefault(false)
      fetchAddresses()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi thêm địa chỉ')
    } finally {
      setSubmittingAddress(false)
    }
  }

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xoá địa chỉ này?')) return
    try {
      await userApi.deleteAddress(id)
      toast.success('Đã xoá địa chỉ thành công')
      fetchAddresses()
    } catch {
      toast.error('Lỗi xoá địa chỉ')
    }
  }

  const handleSetDefaultAddress = async (id) => {
    try {
      await userApi.setDefaultAddress(id)
      toast.success('Đặt địa chỉ mặc định thành công')
      fetchAddresses()
    } catch {
      toast.error('Lỗi thiết lập địa chỉ')
    }
  }

  return (
    <div className="account-page container">
      <div className="account-layout">
        {/* Sidebar Nav */}
        <aside className="account-sidebar">
          <div className="user-profile-summary">
            <div className="profile-avatar">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div>
              <h3>{user?.fullName}</h3>
              <p>{user?.email}</p>
            </div>
          </div>

          <ul className="account-tabs-nav">
            <li>
              <button
                className={`tab-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <FiUser /> Thông tin tài khoản
              </button>
            </li>
            <li>
              <button
                className={`tab-nav-btn ${activeTab === 'addresses' ? 'active' : ''}`}
                onClick={() => setActiveTab('addresses')}
              >
                <FiMapPin /> Sổ địa chỉ
              </button>
            </li>
            <li>
              <button
                className={`tab-nav-btn ${activeTab === 'password' ? 'active' : ''}`}
                onClick={() => setActiveTab('password')}
              >
                <FiLock /> Đổi mật khẩu
              </button>
            </li>
          </ul>
        </aside>

        {/* Content Area */}
        <main className="account-content">
          {/* TAB: PROFILE */}
          {activeTab === 'profile' && (
            <div className="account-card">
              <h2>Thông Tin Tài Khoản</h2>
              <p className="card-subtitle">Quản lý và cập nhật thông tin cá nhân của bạn</p>

              <form onSubmit={handleProfileSubmit} className="profile-form">
                <div className="form-group">
                  <label>Email đăng nhập (không thể thay đổi)</label>
                  <input type="text" value={user?.email} className="form-input" disabled />
                </div>

                <div className="form-group">
                  <label htmlFor="fullName">Họ và tên</label>
                  <input
                    type="text"
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Số điện thoại</label>
                  <input
                    type="text"
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <button type="submit" disabled={updatingProfile} className="btn btn-primary">
                  {updatingProfile ? 'Đang cập nhật...' : 'Lưu Thay Đổi'}
                </button>
              </form>
            </div>
          )}

          {/* TAB: ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="account-card">
              <div className="card-header-row">
                <div>
                  <h2>Sổ Địa Chỉ Giao Hàng</h2>
                  <p className="card-subtitle">Nơi quản lý các địa điểm nhận bánh</p>
                </div>
                {!showAddressForm && (
                  <button onClick={() => setShowAddressForm(true)} className="btn btn-primary btn-sm flex-center">
                    <FiPlus /> Thêm địa chỉ mới
                  </button>
                )}
              </div>

              {showAddressForm ? (
                <div className="address-form-box">
                  <h3>Thêm địa chỉ giao hàng mới</h3>
                  <form onSubmit={handleAddressSubmit} className="address-form">
                    <div className="form-row-2">
                      <div className="form-group">
                        <label>Tên người nhận</label>
                        <input type="text" value={addrName} onChange={e => setAddrName(e.target.value)} className="form-input" required />
                      </div>
                      <div className="form-group">
                        <label>Số điện thoại</label>
                        <input type="text" value={addrPhone} onChange={e => setAddrPhone(e.target.value)} className="form-input" required />
                      </div>
                    </div>

                    <div className="form-row-3">
                      <div className="form-group">
                        <label>Tỉnh / Thành phố</label>
                        <input type="text" placeholder="TP. Hồ Chí Minh" value={province} onChange={e => setProvince(e.target.value)} className="form-input" required />
                      </div>
                      <div className="form-group">
                        <label>Quận / Huyện</label>
                        <input type="text" placeholder="Quận 1" value={district} onChange={e => setDistrict(e.target.value)} className="form-input" required />
                      </div>
                      <div className="form-group">
                        <label>Phường / Xã</label>
                        <input type="text" placeholder="Phường Bến Nghé" value={ward} onChange={e => setWard(e.target.value)} className="form-input" required />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Số nhà, Tên đường</label>
                      <input type="text" placeholder="123 Nguyễn Huệ" value={street} onChange={e => setStreet(e.target.value)} className="form-input" required />
                    </div>

                    <div className="form-checkbox">
                      <input type="checkbox" id="isDefault" checked={isDefault} onChange={e => setIsDefault(e.target.checked)} />
                      <label htmlFor="isDefault">Đặt làm địa chỉ mặc định</label>
                    </div>

                    <div className="form-actions">
                      <button type="submit" disabled={submittingAddress} className="btn btn-primary">
                        {submittingAddress ? 'Đang lưu...' : 'Lưu địa chỉ'}
                      </button>
                      <button type="button" onClick={() => setShowAddressForm(false)} className="btn btn-outline">
                        Hủy
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="addresses-list">
                  {loadingAddresses ? (
                    <div className="spinner"></div>
                  ) : addresses.length > 0 ? (
                    addresses.map((addr) => (
                      <div key={addr.id} className={`address-item ${addr.isDefault ? 'default' : ''}`}>
                        <div className="address-info-main">
                          <div className="address-header">
                            <span className="name">{addr.fullName}</span>
                            <span className="phone">({addr.phone})</span>
                            {addr.isDefault && <span className="default-badge">Mặc định</span>}
                          </div>
                          <p className="address-text">
                            {addr.street}, {addr.ward}, {addr.district}, {addr.province}
                          </p>
                        </div>
                        <div className="address-actions">
                          {!addr.isDefault && (
                            <button
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="btn btn-ghost btn-sm text-success"
                            >
                              Đặt mặc định
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="btn-icon text-danger"
                            title="Xoá địa chỉ"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="empty-text">Bạn chưa lưu địa chỉ giao hàng nào.</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB: PASSWORD */}
          {activeTab === 'password' && (
            <div className="account-card">
              <h2>Đổi Mật Khẩu</h2>
              <p className="card-subtitle">Đảm bảo an toàn tài khoản bằng mật khẩu mạnh</p>

              <form onSubmit={handlePasswordSubmit} className="password-form">
                <div className="form-group">
                  <label htmlFor="oldPassword">Mật khẩu hiện tại</label>
                  <input
                    type="password"
                    id="oldPassword"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="newPassword">Mật khẩu mới</label>
                  <input
                    type="password"
                    id="newPassword"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <button type="submit" disabled={updatingPassword} className="btn btn-primary">
                  {updatingPassword ? 'Đang thực hiện...' : 'Cập Nhật Mật Khẩu'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
