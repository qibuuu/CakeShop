import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiMail, FiArrowLeft } from 'react-icons/fi'
import { authApi } from '../api'
import { toast } from 'react-toastify'
import './Auth.css'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) {
      toast.error('Vui lòng nhập email')
      return
    }
    setLoading(true)
    try {
      await authApi.forgotPassword(email.trim())
      toast.success('Mã OTP khôi phục mật khẩu đã được gửi đến email của bạn!')
      setIsSent(true)
      // Redirect to reset-password after short delay
      setTimeout(() => {
        navigate('/reset-password', { state: { email: email.trim() } })
      }, 3000)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không tìm thấy tài khoản với email này.')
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
            <span className="auth-logo-icon">🔑</span>
            <h2>Quên Mật Khẩu?</h2>
            <p>Nhập email của bạn để nhận mã khôi phục OTP</p>
          </div>

          {isSent ? (
            <div className="auth-success-state">
              <span className="success-check">📩</span>
              <h3>Đã Gửi Email Khôi Phục</h3>
              <p>Hệ thống đã gửi hướng dẫn tới <strong>{email}</strong>. Bạn đang được chuyển hướng sang trang đặt lại mật khẩu...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">Email tài khoản</label>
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

              <button type="submit" disabled={loading} className="btn btn-primary w-100 auth-submit-btn">
                {loading ? 'Đang gửi yêu cầu...' : 'Gửi Mã Khôi Phục OTP'}
              </button>
            </form>
          )}

          <div className="auth-footer">
            <p>
              Nhớ mật khẩu? <Link to="/login">Đăng nhập</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
