'use client'

import React from 'react'
import { useShop } from './ShopProvider'

/** Cart icon with a live item-count badge; opens the cart drawer. For the header. */
export default function CartButton({ className = '' }: { className?: string }) {
  const { count, openCart, hydrated } = useShop()

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={`Open cart${hydrated && count > 0 ? `, ${count} item${count === 1 ? '' : 's'}` : ''}`}
      className={`relative p-2 text-gray-700 transition-colors hover:text-terracotta ${className}`}
    >
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
      {hydrated && count > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta px-1 font-Montserrat text-[10px] font-bold text-white">
          {count}
        </span>
      ) : null}
    </button>
  )
}
