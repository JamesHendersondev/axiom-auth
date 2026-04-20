import type React from 'react';
import { Navbar } from '@/components/marketing/navbar';

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export default function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <Navbar />
      {/*   <div className="flex-1">{children}</div> */}
    </div>
  );
}
