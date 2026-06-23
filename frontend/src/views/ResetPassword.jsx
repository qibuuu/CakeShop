import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { FiMail, FiLock, FiKey, FiArrowLeft } from 'react-icons/fi'
import { authApi } from '../api'
import { toast } from 'react-toastify'
import './Auth.css'

export default function ResetPassword() {
  const location = useLocation()
  const navigate = useNavigate()

  // State
  const [email, setEmail] = useState(location.state?.email || '')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!email.trim() || !otp.trim() || !newPassword.trim()) {
      toast.error('Vui lòng điền đầy đủ các trường')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không trùng khớp')
      return
    }

    setLoading(true)
    try {
      await authApi.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword: newPassword
      })
      toast.success('Mật khẩu của bạn đã được cập nhật thành công! Vui lòng đăng nhập lại.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Mã OTP không hợp lệ hoặc đã hết hạn.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-overlay"></div>
      <div className="auth-card-container">
        <Link to="/login" className="auth-back-link">
          <FiArrowLeft /> Về trang đăng nhập
        </Link>

        <div className="auth-card">
          <div className="auth-header">
            <span className="auth-logo-icon">🔒</span>
            <h2>Đặt Lại Mật Khẩu</h2>
            <p>Nhập mã OTP và mật khẩu mới của bạn</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email đăng ký</label>
              <div className="input-with-icon">
                <FiMail className="input-icon" />
                <input
                  type="email"
                  id="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="otp">Mã xác thực OTP</label>
              <div className="input-with-icon">
                <FiKey className="input-icon" />
                <input
                  type="text"
                  id="otp"
                  placeholder="Nhập mã OTP..."
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">Mật khẩu mới</label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input
                  type="password"
                  id="newPassword"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Xác nhận mật khẩu mới</label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input
                  type="password"
                  id="confirmPassword"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary w-100 auth-submit-btn">
              {loading ? 'Đang thực hiện...' : 'Đặt Lại Mật Khẩu'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
