import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'A/B Consulting Proposal Tool',
  description: 'AI-powered consulting proposal generation for A/B Consulting',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 antialiased">
        {children}
      </body>
    </html>
  )
}
