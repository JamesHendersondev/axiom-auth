// src/app/(marketing)/layout.tsx
import type React from 'react';
import { BackgroundLines } from '@/components/marketing/background-lines';
import { Navbar } from '@/components/marketing/navbar';

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export default function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <BackgroundLines />
      <Navbar />
      <div className="flex-1 relative z-10">{children}</div>
    </div>
  );
}
