import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cam Ranh AI Academy & Services',
  description: 'Website PWA bán khóa học AI, dịch vụ triển khai AI, CMS mini và dashboard học viên.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'Cam Ranh AI',
    statusBarStyle: 'black-translucent'
  }
};

export const viewport: Viewport = {
  themeColor: '#31d3a2',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
