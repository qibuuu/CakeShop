import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiTrendingUp, FiShoppingBag, FiGrid, FiCompass, FiTag, FiStar, FiLogOut, FiArrowLeft } from 'react-icons/fi'
import './AdminLayout.css'

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const menuItems = [
    { path: '/admin', label: 'Tổng quan', icon: <FiTrendingUp /> },
    { path: '/admin/products', label: 'Sản phẩm', icon: <FiShoppingBag /> },
    { path: '/admin/categories', label: 'Danh mục', icon: <FiGrid /> },
    { path: '/admin/orders', label: 'Đơn hàng', icon: <FiCompass /> },
    { path: '/admin/coupons', label: 'Mã giảm giá', icon: <FiTag /> },
    { path: '/admin/reviews', label: 'Đánh giá', icon: <FiStar /> },
  ]

  return (
    <div className="admin-layout-container">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="logo-icon">🎂</span>
          <h2>CakeShop Admin</h2>
        </div>

        <ul className="admin-nav-menu">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`admin-nav-link ${location.pathname === item.path ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-nav-link text-neutral">
            <FiArrowLeft />
            <span>Về trang chủ</span>
          </Link>
          <button onClick={handleLogout} className="admin-nav-link text-danger logout-btn">
            <FiLogOut />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-section">
        {/* Header */}
        <header className="admin-header">
          <div className="admin-header-title">
            <h3>Hệ thống quản trị tiệm bánh</h3>
          </div>
          <div className="admin-user-info">
            <div className="admin-avatar">
              {user?.fullName?.charAt(0) || 'A'}
            </div>
            <div className="user-details">
              <strong>{user?.fullName}</strong>
              <span>{user?.role}</span>
            </div>
          </div>
        </header>

        {/* Content wrapper */}
        <main className="admin-content-body">
          {children}
        </main>
      </div>
    </div>
  )
}
