import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const KEY = 'xb_cart'

const read = () => {
  try {
    const value = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(read)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      /* yaddaş doludursa səbət sessiya ərzində işləyir */
    }
  }, [items])

  const add = useCallback((item) => {
    setItems((prev) => {
      const same = prev.find(
        (i) => i.productId === item.productId && (i.size || null) === (item.size || null) && (i.color || null) === (item.color || null),
      )
      if (same) return prev
      return [...prev, { ...item, key: `${item.productId}-${item.size || ''}-${item.color || ''}` }]
    })
  }, [])

  const remove = useCallback((key) => {
    setItems((prev) => prev.filter((i) => i.key !== key))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const total = useMemo(() => items.reduce((sum, i) => sum + (Number(i.price) || 0), 0), [items])
  const count = items.length

  const value = useMemo(() => ({ items, add, remove, clear, total, count }), [items, add, remove, clear, total, count])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  return useContext(CartContext)
}
