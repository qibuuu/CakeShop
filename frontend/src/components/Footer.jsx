import { Link } from 'react-router-dom'
import { FiFacebook, FiInstagram, FiMail, FiPhone, FiMapPin } from 'react-icons/fi'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="logo-icon">🎂</span>
            <span className="logo-text">Cake<span className="logo-accent">Shop</span></span>
          </Link>
          <p className="footer-desc">
            Mang hương vị ngọt ngào và những khoảnh khắc yêu thương đến mọi nhà qua những chiếc bánh kem premium hảo hạng nhất.
          </p>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="social-btn"><FiFacebook /></a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-btn"><FiInstagram /></a>
          </div>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-title">Khám Phá</h4>
          <ul className="footer-links">
            <li><Link to="/products">Tất cả bánh</Link></li>
            <li><Link to="/products?category=banh-sinh-nhat">Bánh sinh nhật</Link></li>
            <li><Link to="/products?featured=true">Bánh nổi bật</Link></li>
          </ul>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-title">Chính Sách</h4>
          <ul className="footer-links">
            <li><a href="#shipping">Giao hàng tận nơi</a></li>
            <li><a href="#payment">Hình thức thanh toán</a></li>
            <li><a href="#terms">Điều khoản & Bảo mật</a></li>
          </ul>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-title">Liên Hệ</h4>
          <ul className="footer-contact">
            <li><FiMapPin /> 123 Đường Sách, Quận 1, TP. Hồ Chí Minh</li>
            <li><FiPhone /> +84 987 654 321</li>
            <li><FiMail /> contact@cakeshop.com</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>&copy; {new Date().getFullYear()} CakeShop. Tất cả quyền được bảo lưu.</p>
          <p>Thiết kế bởi Senior Java & React Developer 🍰</p>
        </div>
      </div>
    </footer>
  )
}
