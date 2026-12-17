import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { AuthProvider } from '@/lib/auth-context'
import { FinanceProvider } from '@/lib/finance-context'
import { MonthProvider } from '@/lib/month-context'
import { AppShell } from '@/components/layout/app-shell'
import { ServiceWorkerRegister } from '@/components/pwa/service-worker-register'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const _geist = Geist({ subsets: ['latin'] })
const _geistMono = Geist_Mono({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'FinControl - Controle Financeiro Inteligente',
    template: '%s | FinControl',
  },
  description: 'Controle seus gastos de forma simples e inteligente com insights de IA',
  applicationName: 'FinControl',
  appleWebApp: {
    capable: true,
    title: 'FinControl',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0d0f12',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="font-sans antialiased">
        <AuthProvider>
          <FinanceProvider>
            <MonthProvider>
              <AppShell>{children}</AppShell>
            </MonthProvider>
          </FinanceProvider>
        </AuthProvider>
        <Toaster theme="dark" position="top-center" richColors />
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
