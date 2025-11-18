import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Driver Helper - Your Smart Driving Companion',
  description: 'Offline-first app for Indian drivers with AI assistance',
  manifest: '/manifest.json',
  themeColor: '#2563eb',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
