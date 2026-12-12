import { Suspense } from 'react'
import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/navbar'

export const metadata: Metadata = {
  title: 'Ajaia Docs — Collaborative Document Editor',
  description: 'Lightweight collaborative rich-text document editor',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <Suspense fallback={<div className="h-14 border-b bg-white" />}>
          <Navbar />
        </Suspense>
        {children}
      </body>
    </html>
  )
}
