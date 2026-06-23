import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { FiShoppingCart, FiUser, FiSearch, FiMenu, FiX, FiLogOut,
         FiPackage, FiSettings, FiChevronDown } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { toast } from 'react-toastify'
import './Navbar.css'

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { itemCount, setIsOpen: openCart } = useCart()
  const navigate = useNavigate()
  const location = useLocation()

  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const userMenuRef = useRef(null)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setUserMenuOpen(false)
  }, [location])

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setSearchOpen(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    toast.success('Đăng xuất thành công')
    navigate('/')
  }

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🎂</span>
          <span className="logo-text">Cake<span className="logo-accent">Shop</span></span>
        </Link>

        {/* Desktop Nav */}
        <ul className="navbar-links">
          <li><Link to="/" className="nav-link">Trang chủ</Link></li>
          <li><Link to="/products" className="nav-link">Sản phẩm</Link></li>
          <li><Link to="/products?category=banh-sinh-nhat" className="nav-link">Bánh sinh nhật</Link></li>
          <li><Link to="/products?featured=true" className="nav-link">Nổi bật</Link></li>
        </ul>

        {/* Actions */}
        <div className="navbar-actions">
          {/* Search */}
          <div className={`search-container ${searchOpen ? 'open' : ''}`}>
            <form onSubmit={handleSearch} className="search-form">
              <input
                type="text"
                placeholder="Tìm kiếm bánh..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
                autoFocus={searchOpen}
              />
            </form>
            <button
              className="btn-icon nav-icon-btn"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Tìm kiếm"
            >
              {searchOpen ? <FiX size={20} /> : <FiSearch size={20} />}
            </button>
          </div>

          {/* Cart */}
          <button
            className="btn-icon nav-icon-btn cart-btn"
            onClick={() => openCart(true)}
            aria-label="Giỏ hàng"
          >
            <FiShoppingCart size={20} />
            {itemCount > 0 && (
              <span className="cart-badge">{itemCount > 99 ? '99+' : itemCount}</span>
            )}
          </button>

          {/* User Menu */}
          {isAuthenticated ? (
            <div className="user-menu-wrapper" ref={userMenuRef}>
              <button
                className="user-menu-trigger"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <div className="user-avatar">
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
                <span className="user-name">{user?.fullName?.split(' ').pop()}</span>
                <FiChevronDown size={14} className={userMenuOpen ? 'rotated' : ''} />
              </button>

              {userMenuOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown-header">
                    <p className="user-dropdown-name">{user?.fullName}</p>
                    <p className="user-dropdown-email">{user?.email}</p>
                  </div>
                  <div className="user-dropdown-body">
                    <Link to="/account" className="dropdown-item">
                      <FiUser size={16} /> Tài khoản của tôi
                    </Link>
                    <Link to="/orders" className="dropdown-item">
                      <FiPackage size={16} /> Đơn hàng của tôi
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item">
                        <FiSettings size={16} /> Quản trị
                      </Link>
                    )}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item danger" onClick={handleLogout}>
                      <FiLogOut size={16} /> Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-ghost btn-sm">Đăng nhập</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Đăng ký</Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="btn-icon nav-icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="mobile-menu">
          <form onSubmit={handleSearch} className="mobile-search">
            <input
              type="text"
              placeholder="Tìm kiếm bánh..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <FiSearch />
            </button>
          </form>
          <ul className="mobile-links">
            <li><Link to="/" className="mobile-link">🏠 Trang chủ</Link></li>
            <li><Link to="/products" className="mobile-link">🛍️ Sản phẩm</Link></li>
            <li><Link to="/products?featured=true" className="mobile-link">⭐ Nổi bật</Link></li>
            {isAuthenticated ? (
              <>
                <li><Link to="/account" className="mobile-link">👤 Tài khoản</Link></li>
                <li><Link to="/orders" className="mobile-link">📦 Đơn hàng</Link></li>
                {isAdmin && <li><Link to="/admin" className="mobile-link">⚙️ Quản trị</Link></li>}
                <li>
                  <button className="mobile-link mobile-logout" onClick={handleLogout}>
                    🚪 Đăng xuất
                  </button>
                </li>
              </>
            ) : (
              <>
                <li><Link to="/login" className="mobile-link">🔐 Đăng nhập</Link></li>
                <li><Link to="/register" className="mobile-link">✨ Đăng ký</Link></li>
              </>
            )}
          </ul>
        </div>
      )}
    </nav>
  )
}
