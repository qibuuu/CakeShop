import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

// Global Components
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'

// Views
import Home from './views/Home'
import Products from './views/Products'
import ProductDetail from './views/ProductDetail'
import Login from './views/Login'
import Register from './views/Register'
import ForgotPassword from './views/ForgotPassword'
import ResetPassword from './views/ResetPassword'
import VerifyEmail from './views/VerifyEmail'
import Account from './views/Account'
import Orders from './views/Orders'
import OrderDetail from './views/OrderDetail'
import Checkout from './views/Checkout'

// Admin Views
import AdminDashboard from './views/admin/AdminDashboard'
import AdminProducts from './views/admin/AdminProducts'
import AdminCategories from './views/admin/AdminCategories'
import AdminOrders from './views/admin/AdminOrders'
import AdminCoupons from './views/admin/AdminCoupons'
import AdminReviews from './views/admin/AdminReviews'

// CSS
import './index.css'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <div className="loading-spinner-container"><div className="spinner"></div></div>
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  if (loading) return <div className="loading-spinner-container"><div className="spinner"></div></div>
  return isAuthenticated && isAdmin ? children : <Navigate to="/" replace />
}

function MainLayout({ children }) {
  return (
    <div className="app-layout">
      <Navbar />
      <CartDrawer />
      <main className="main-content">{children}</main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<MainLayout><Home /></MainLayout>} />
            <Route path="/products" element={<MainLayout><Products /></MainLayout>} />
            <Route path="/products/:slug" element={<MainLayout><ProductDetail /></MainLayout>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />

            {/* Protected Customer Routes */}
            <Route path="/account" element={
              <ProtectedRoute>
                <MainLayout><Account /></MainLayout>
              </ProtectedRoute>
            } />
            <Route path="/checkout" element={
              <ProtectedRoute>
                <MainLayout><Checkout /></MainLayout>
              </ProtectedRoute>
            } />
            <Route path="/orders" element={
              <ProtectedRoute>
                <MainLayout><Orders /></MainLayout>
              </ProtectedRoute>
            } />
            <Route path="/orders/:code" element={
              <ProtectedRoute>
                <MainLayout><OrderDetail /></MainLayout>
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } />
            <Route path="/admin/products" element={
              <AdminRoute>
                <AdminProducts />
              </AdminRoute>
            } />
            <Route path="/admin/categories" element={
              <AdminRoute>
                <AdminCategories />
              </AdminRoute>
            } />
            <Route path="/admin/orders" element={
              <AdminRoute>
                <AdminOrders />
              </AdminRoute>
            } />
            <Route path="/admin/coupons" element={
              <AdminRoute>
                <AdminCoupons />
              </AdminRoute>
            } />
            <Route path="/admin/reviews" element={
              <AdminRoute>
                <AdminReviews />
              </AdminRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
