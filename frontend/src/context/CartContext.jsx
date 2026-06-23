import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { cartApi } from '../api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) { setCart(null); return }
    setLoading(true)
    try {
      const res = await cartApi.getCart()
      setCart(res.data)
    } catch {
      setCart(null)
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const addToCart = useCallback(async (productId, quantity = 1) => {
    const res = await cartApi.addItem({ productId, quantity })
    setCart(res.data)
    setIsOpen(true)
    return res.data
  }, [])

  const updateItem = useCallback(async (itemId, quantity) => {
    const res = await cartApi.updateItem(itemId, quantity)
    setCart(res.data)
    return res.data
  }, [])

  const removeItem = useCallback(async (itemId) => {
    const res = await cartApi.removeItem(itemId)
    setCart(res.data)
    return res.data
  }, [])

  const clearCart = useCallback(async () => {
    await cartApi.clearCart()
    setCart(null)
  }, [])

  const itemCount = cart?.totalItems || 0
  const subtotal = cart?.subtotal || 0

  return (
    <CartContext.Provider value={{
      cart, loading, isOpen, setIsOpen,
      fetchCart, addToCart, updateItem, removeItem, clearCart,
      itemCount, subtotal
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
