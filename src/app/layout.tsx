import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Embedded Dashboard',
  description: 'React + Next.js live telemetry dashboard',
  icons:{
    icon: "/sony-logo-02.png",
}
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
