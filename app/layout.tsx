import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SSR Demo — Next.js',
  description: 'Next.js Server-Side Rendering Demo',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-gray-100 min-h-screen font-mono">
        {children}
      </body>
    </html>
  )
}
