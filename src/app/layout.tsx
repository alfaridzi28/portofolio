import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import './globals.css'
const sans = Geist({ subsets: ['latin'], variable: '--sans' })
const mono = Geist_Mono({ subsets: ['latin'], variable: '--mono' })
export const metadata: Metadata = {
  manifest: '/manifest.webmanifest',
  icons: { icon: '/app-icon/192', apple: '/app-icon/180' },
  appleWebApp: { capable: true, title: 'Rifqi' },
}
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#10181d' },
    { media: '(prefers-color-scheme: light)', color: '#f6f6f0' },
  ],
  viewportFit: 'cover',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={sans.variable + ' ' + mono.variable}>
        <ThemeProvider attribute="class" defaultTheme="dark" disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
