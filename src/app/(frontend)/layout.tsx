import React from 'react'
import type { Metadata } from 'next'
import { Lora } from 'next/font/google'
import SiteFrame from '../../components/SiteFrame'
import ModalProvider from '../../components/modal/ModalProvider'
import ShopProvider from '../../components/shop/ShopProvider'
import '../globals.css'

const lora = Lora({ subsets: ['latin'], variable: '--font-lora' })

export const metadata: Metadata = {
  icons: {
    icon: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/favicon',
  },
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={lora.variable}>
      <body className="bg-white text-gray-900 antialiased">
        <ModalProvider>
          <ShopProvider>
            <SiteFrame>{children}</SiteFrame>
          </ShopProvider>
        </ModalProvider>
      </body>
    </html>
  )
}
