// src/app/(marketing)/layout.tsx

import { Bebas_Neue, JetBrains_Mono } from 'next/font/google';
import type React from 'react';
import { BackgroundLines } from '@/components/marketing/background-lines';
import { Navbar } from '@/components/marketing/navbar';

interface MarketingLayoutProps {
  children: React.ReactNode;
}

const bebas = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
  display: 'swap',
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  preload: true,
});

export default function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <div
      className={`${bebas.variable} ${jetbrainsMono.variable} relative flex min-h-screen flex-col bg-background`}
    >
      <BackgroundLines />
      <Navbar />
      <main className="relative z-10 flex-1">{children}</main>
    </div>
  );
}
