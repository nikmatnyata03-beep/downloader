import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MediaDL — Universal Media Downloader',
  description: 'Download video, audio, and images from 1500+ platforms with quality & format control',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
