import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { profile } from '@/lib/portfolio-data'
import { description, preview, siteUrl, title } from '@/lib/site'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: { google: 'INC4loIrFB5-57mVhcdzZZQnGj_X9_GieUls-yRWA-0' },
  title,
  description,
  authors: [{ name: profile.name, url: siteUrl }],
  alternates: { canonical: siteUrl },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  openGraph: {
    type: 'website',
    siteName: profile.name,
    locale: 'en_US',
    url: siteUrl,
    title,
    description,
    images: [preview],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [{ url: preview.url, alt: preview.alt }],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover' as const,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} bg-[#245edb]`}
    >
      <body className="font-tahoma">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
