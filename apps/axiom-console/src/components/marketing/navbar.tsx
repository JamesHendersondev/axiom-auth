'use client';

import Image from 'next/image';
import Link from 'next/link';

export function Navbar() {
  return (
    <header className="fixed top-0 z-50 w-full px-8 py-4 md:py-6">
      <div className="grid grid-cols-3 items-center">
        {/* Left Logo */}
        <div className="flex">
          <Link
            href="/"
            className="inline-flex items-center gap-0.5 transition-opacity hover:opacity-90"
          >
            <Image src="/marketing/logo.svg" alt="Axiom Logo" width={32} height={32} priority />
            <span className="font-bold text-primary-400">XIOM</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
