import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { Nav } from '@/components/nav'
import { Toaster } from '@/components/ui/sonner'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Finance Tracker',
  description: 'Personal finance & portfolio tracker',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${geist.className} bg-background text-foreground min-h-full`}>
        <div className="flex min-h-screen">
          <Nav />
          <main className="flex-1 p-8 overflow-auto">{children}</main>
        </div>
        <Toaster />
      </body>
    </html>
  )
}
