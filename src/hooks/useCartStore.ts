import { useCallback, useMemo, useState } from 'react'
import type { CartItem, CatalogProduct } from '../types/catalog'

export function useCartStore() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)

  const addToCart = useCallback((product: CatalogProduct, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)

      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        )
      }

      return [...prev, { ...product, quantity }]
    })
    setIsCartOpen(true)
  }, [])

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== productId))
      return
    }

    setCart((prev) => prev.map((item) => (item.id === productId ? { ...item, quantity } : item)))
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== productId))
  }, [])

  const toggleCart = useCallback(() => {
    setIsCartOpen((prev) => !prev)
  }, [])

  const closeCart = useCallback(() => {
    setIsCartOpen(false)
  }, [])

  const openCart = useCallback(() => {
    setIsCartOpen(true)
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  )

  const totalPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.priceAmount * item.quantity, 0),
    [cart]
  )

  return {
    cart,
    isCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    toggleCart,
    closeCart,
    openCart,
    clearCart,
    totalItems,
    totalPrice,
  }
}
