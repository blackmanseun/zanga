'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  CURRENCIES,
  DEFAULT_CURRENCY,
  amountIn,
  isCurrencyEnabled,
  type CartItem,
  type Currency,
  type ShopProduct,
} from './shopTypes'

const CURRENCY_KEY = 'zanga.shop.currency'
const CART_KEY = 'zanga.shop.cart'

type ShopContextValue = {
  /** True once localStorage has been read — guards against SSR/first-paint mismatch. */
  hydrated: boolean

  // Currency (one per cart)
  currency: Currency
  currencies: readonly Currency[]
  setCurrency: (c: Currency) => void

  // Cart
  items: CartItem[]
  count: number
  has: (productId: string) => boolean
  addItem: (product: ShopProduct) => void
  removeItem: (productId: string) => void
  clear: () => void

  /** Subtotal in the active currency, and how many items can't be priced in it. */
  subtotal: number
  unavailableCount: number

  // Cart drawer open state
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
}

const ShopContext = createContext<ShopContextValue | null>(null)

function isCurrency(value: unknown): value is Currency {
  return typeof value === 'string' && (CURRENCIES as readonly string[]).includes(value)
}

export default function ShopProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false)
  const [currency, setCurrencyState] = useState<Currency>(DEFAULT_CURRENCY)
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)

  // Load persisted state after mount.
  useEffect(() => {
    try {
      // Only restore a currency that is still selectable (a previously saved,
      // now-disabled currency falls back to the default).
      const savedCurrency = window.localStorage.getItem(CURRENCY_KEY)
      if (isCurrency(savedCurrency) && isCurrencyEnabled(savedCurrency)) setCurrencyState(savedCurrency)

      const savedCart = window.localStorage.getItem(CART_KEY)
      if (savedCart) {
        const parsed = JSON.parse(savedCart)
        if (Array.isArray(parsed)) setItems(parsed as CartItem[])
      }
    } catch {
      // Ignore malformed storage.
    }
    setHydrated(true)
  }, [])

  // Persist on change (only after hydration, so we don't clobber saved state on first render).
  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(CURRENCY_KEY, currency)
    } catch {
      /* storage unavailable */
    }
  }, [currency, hydrated])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items))
    } catch {
      /* storage unavailable */
    }
  }, [items, hydrated])

  // Guard against selecting a disabled ("coming soon") currency.
  const setCurrency = useCallback((c: Currency) => {
    if (isCurrencyEnabled(c)) setCurrencyState(c)
  }, [])

  const addItem = useCallback((product: ShopProduct) => {
    setItems((prev) => {
      if (prev.some((i) => i.productId === product.id)) return prev // digital goods: one each
      return [
        ...prev,
        { productId: product.id, title: product.title, category: product.category ?? null, prices: product.prices },
      ]
    })
    setIsOpen(true)
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const has = useCallback((productId: string) => items.some((i) => i.productId === productId), [items])

  const { subtotal, unavailableCount } = useMemo(() => {
    let sum = 0
    let missing = 0
    for (const item of items) {
      const amt = amountIn(item.prices, currency)
      if (typeof amt === 'number') sum += amt
      else missing += 1
    }
    return { subtotal: sum, unavailableCount: missing }
  }, [items, currency])

  const value = useMemo<ShopContextValue>(
    () => ({
      hydrated,
      currency,
      currencies: CURRENCIES,
      setCurrency,
      items,
      count: items.length,
      has,
      addItem,
      removeItem,
      clear,
      subtotal,
      unavailableCount,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    }),
    [hydrated, currency, setCurrency, items, has, addItem, removeItem, clear, subtotal, unavailableCount, isOpen],
  )

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop must be used inside ShopProvider')
  return ctx
}
