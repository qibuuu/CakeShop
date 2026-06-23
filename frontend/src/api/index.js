import api from './axios'

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
}

export const userApi = {
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data),
  changePassword: (data) => api.put('/users/me/password', data),
  getAddresses: () => api.get('/users/me/addresses'),
  addAddress: (data) => api.post('/users/me/addresses', data),
  updateAddress: (id, data) => api.put(`/users/me/addresses/${id}`, data),
  deleteAddress: (id) => api.delete(`/users/me/addresses/${id}`),
  setDefaultAddress: (id) => api.patch(`/users/me/addresses/${id}/default`),
}

export const productApi = {
  getAll: (params) => api.get('/products', { params }),
  getBySlug: (slug) => api.get(`/products/${slug}`),
  getFeatured: () => api.get('/products/featured'),
  getByCategorySlug: (slug, params) =>
    api.get(`/products/category/${slug}`, { params }),
  getReviews: (id, params) => api.get(`/products/${id}/reviews`, { params }),
}

export const categoryApi = {
  getAll: () => api.get('/categories'),
  getBySlug: (slug) => api.get(`/categories/${slug}`),
}

export const cartApi = {
  getCart: () => api.get('/cart'),
  addItem: (data) => api.post('/cart/items', data),
  updateItem: (itemId, quantity) =>
    api.put(`/cart/items/${itemId}`, null, { params: { quantity } }),
  removeItem: (itemId) => api.delete(`/cart/items/${itemId}`),
  clearCart: () => api.delete('/cart'),
  validateCoupon: (code, subtotal) =>
    api.post('/cart/validate-coupon', null, { params: { code, subtotal } }),
}

export const orderApi = {
  create: (data) => api.post('/orders', data),
  getMyOrders: (params) => api.get('/orders', { params }),
  getByCode: (code) => api.get(`/orders/${code}`),
  cancel: (code) => api.post(`/orders/${code}/cancel`),
}

export const paymentApi = {
  initiate: (orderId, method) =>
    api.post('/payments/initiate', null, { params: { orderId, method } }),
  getStatus: (orderId) => api.get(`/payments/${orderId}/status`),
}

export const reviewApi = {
  create: (data) => api.post('/reviews', data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
}

export const adminApi = {
  getDashboardStats: () => api.get('/admin/dashboard/stats'),

  // Users
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/status`),
  changeUserRole: (id, role) =>
    api.put(`/admin/users/${id}/role`, null, { params: { role } }),

  // Products
  getProducts: (params) => api.get('/admin/products', { params }),
  createProduct: (data) => api.post('/admin/products', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  updateStock: (id, qty) =>
    api.patch(`/admin/products/${id}/stock`, null, { params: { qty } }),

  // Categories
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),

  // Orders
  getAllOrders: (params) => api.get('/admin/orders', { params }),
  updateOrderStatus: (code, status, note) =>
    api.patch(`/admin/orders/${code}/status`, null, { params: { status, note } }),

  // Coupons
  getCoupons: (params) => api.get('/admin/coupons', { params }),
  createCoupon: (data) => api.post('/admin/coupons', data),
  toggleCoupon: (id) => api.patch(`/admin/coupons/${id}/toggle`),

  // Reviews
  getReviews: (params) => api.get('/admin/reviews', { params }),
  approveReview: (id) => api.patch(`/admin/reviews/${id}/approve`),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
}
