import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { authApi } from '../api'
import { FiCheckCircle, FiXCircle, FiLoader } from 'react-icons/fi'
import './Auth.css'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [status, setStatus] = useState('verifying') // verifying, success, error

  useEffect(() => {
    const triggerVerify = async () => {
      if (!token) {
        setStatus('error')
        return
      }
      try {
        await authApi.verifyEmail(token)
        setStatus('success')
      } catch (err) {
        setStatus('error')
      }
    }
    triggerVerify()
  }, [token])

  return (
    <div className="auth-page">
      <div className="auth-overlay"></div>
      <div className="auth-card-container">
        <div className="auth-card">
          <div className="auth-header">
            <span className="auth-logo-icon">📧</span>
            <h2>Xác Thực Tài Khoản</h2>
          </div>

          <div className="verify-status-container">
            {status === 'verifying' && (
              <div className="verify-state">
                <FiLoader className="verify-icon spin" />
                <h3>Đang xác thực email...</h3>
                <p>Vui lòng đợi giây lát trong khi chúng tôi xử lý yêu cầu.</p>
              </div>
            )}

            {status === 'success' && (
              <div className="verify-state success">
                <FiCheckCircle className="verify-icon" />
                <h3>Xác Thực Thành Công!</h3>
                <p>Tài khoản của bạn đã được kích hoạt thành công. Bây giờ bạn đã có thể bắt đầu mua hàng.</p>
                <Link to="/login" className="btn btn-primary w-100 mt-4">
                  Đăng Nhập Ngay
                </Link>
              </div>
            )}

            {status === 'error' && (
              <div className="verify-state error">
                <FiXCircle className="verify-icon" />
                <h3>Xác Thực Thất Bại</h3>
                <p>Liên kết xác nhận không hợp lệ, đã hết hạn hoặc đã được sử dụng trước đó.</p>
                <Link to="/" className="btn btn-outline w-100 mt-4">
                  Về Trang Chủ
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
