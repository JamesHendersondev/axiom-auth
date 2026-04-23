'use client';

import { AnimatePresence, domAnimation, easeOut, LazyMotion, m } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { developers, features, ListItem } from './navbar.util';
import { ThemeToggle } from './theme-toggle';

const DesktopDropdown = ({ label, items }: { label: string; items: typeof features }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={() => setIsOpen(true)}
      onBlur={() => setIsOpen(false)}
    >
      <button
        type="button"
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors duration-200 cursor-pointer"
      >
        {label}
        <m.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </m.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: easeOut }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-120 bg-background/80 backdrop-blur-xl border border-border rounded-xl shadow-lg overflow-hidden z-50"
          >
            <div className="p-4 grid grid-cols-2 gap-2">
              {items.map((item, idx) => (
                <m.div
                  key={item.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.2, ease: easeOut }}
                >
                  <ListItem {...item} onClick={() => setIsOpen(false)} />
                </m.div>
              ))}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const NavbarDesktopTablet = () => {
  return (
    <m.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: easeOut }}
      className="rounded-full border border-white/10 bg-[#0a0a0a] flex items-center justify-center px-8 py-2 shadow-lg"
    >
      <nav className="flex items-center gap-1">
        <DesktopDropdown label="Features" items={features} />
        <Link
          href="/pricing"
          prefetch={false}
          className="px-3 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors duration-200"
        >
          Pricing
        </Link>
        <DesktopDropdown label="Developers" items={developers} />
        <Link
          href="/about"
          prefetch={false}
          className="px-3 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors duration-200"
        >
          About
        </Link>
        <Link
          href="/contact"
          prefetch={false}
          className="px-3 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors duration-200"
        >
          Contact
        </Link>
      </nav>
    </m.div>
  );
};

const NavbarMobile = ({ isOpen, closeMenu }: { isOpen: boolean; closeMenu: () => void }) => {
  const [view, setView] = useState<'main' | 'features' | 'developers'>('main');

  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => setView('main'), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const isExpanded = view !== 'main';

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            width: isExpanded ? 'calc(100vw - 32px)' : '220px',
          }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.3, ease: easeOut }}
          className="absolute top-full mt-2 rounded-2xl border border-white/10 bg-[#0a0a0a] shadow-xl overflow-hidden z-50 origin-top-right right-0"
        >
          <div className="p-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {view === 'main' && (
                <m.nav
                  key="main"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex flex-col gap-1 w-full"
                >
                  <button
                    type="button"
                    onClick={() => setView('features')}
                    className="flex items-center justify-between w-full p-3 text-white hover:bg-white/5 rounded-lg transition-colors text-sm font-medium"
                  >
                    <span>Features</span>
                    <ChevronDown className="h-4 w-4 -rotate-90 text-white/40" />
                  </button>
                  <Link
                    href="/pricing"
                    prefetch={false}
                    onClick={closeMenu}
                    className="w-full p-3 text-white hover:bg-white/5 rounded-lg transition-colors text-sm font-medium"
                  >
                    Pricing
                  </Link>
                  <button
                    type="button"
                    onClick={() => setView('developers')}
                    className="flex items-center justify-between w-full p-3 text-white hover:bg-white/5 rounded-lg transition-colors text-sm font-medium"
                  >
                    <span>Developers</span>
                    <ChevronDown className="h-4 w-4 -rotate-90 text-white/40" />
                  </button>
                  <Link
                    href="/about"
                    prefetch={false}
                    onClick={closeMenu}
                    className="w-full p-3 text-white hover:bg-white/5 rounded-lg transition-colors text-sm font-medium"
                  >
                    About
                  </Link>
                  <Link
                    href="/contact"
                    prefetch={false}
                    onClick={closeMenu}
                    className="w-full p-3 text-white hover:bg-white/5 rounded-lg transition-colors text-sm font-medium"
                  >
                    Contact
                  </Link>
                </m.nav>
              )}

              {view === 'features' && (
                <m.div
                  key="features"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex flex-col w-full h-[80vh]"
                >
                  <button
                    type="button"
                    onClick={() => setView('main')}
                    className="flex items-center justify-center gap-2 p-3 mb-4 text-white font-bold text-lg border-b border-white/10 w-full"
                  >
                    <ChevronDown className="h-5 w-5 rotate-90" />
                    <span>Features</span>
                  </button>
                  <div className="grid grid-cols-1 gap-1 max-h-[60vh] overflow-y-auto">
                    {features.map((item) => (
                      <ListItem key={item.href} {...item} onClick={closeMenu} />
                    ))}
                  </div>
                </m.div>
              )}

              {view === 'developers' && (
                <m.div
                  key="developers"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex flex-col w-full h-[80vh]"
                >
                  <button
                    type="button"
                    onClick={() => setView('main')}
                    className="flex items-center justify-center gap-2 p-3 mb-4 text-white font-bold text-lg border-b border-white/10 w-full"
                  >
                    <ChevronDown className="h-5 w-5 rotate-90" />
                    <span>Developers</span>
                  </button>
                  <div className="grid grid-cols-1 gap-1 max-h-[60vh] overflow-y-auto">
                    {developers.map((item) => (
                      <ListItem key={item.href} {...item} onClick={closeMenu} />
                    ))}
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export const Navbar = () => {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <LazyMotion features={domAnimation}>
      <header className="sticky top-0 z-50 w-full px-4 md:px-8 py-4 md:py-6">
        <div className="relative max-w-7xl mx-auto">
          <div className="flex items-center justify-between md:grid md:grid-cols-3">
            {/* Column 1: Logo */}
            <m.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: easeOut }}
              className="flex"
            >
              <Link
                href="/"
                className="inline-flex items-center gap-0.5 transition-opacity hover:opacity-90"
              >
                <Image
                  src="/marketing/logo.png"
                  alt="Axiom Logo"
                  width={32}
                  height={32}
                  className="h-auto w-8"
                />
                <span className="font-bold text-foreground text-xl tracking-wide">XIOM</span>
              </Link>
            </m.div>

            {/* Column 2: Desktop Links */}
            <div className="justify-center flex-1 hidden md:flex">
              <NavbarDesktopTablet />
            </div>

            {/* Column 3: Actions (Theme Toggle & Mobile Menu) */}
            <div className="flex justify-end items-center gap-2 flex-1 relative">
              {/* Theme Toggle appears here for both Desktop & Mobile */}
              <m.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                <ThemeToggle />
              </m.div>

              <div className="md:hidden flex items-center">
                <m.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setOpen(!open)}
                  className="cursor-pointer p-2 rounded-lg hover:bg-white/10 transition-colors text-white"
                  aria-label="Toggle navigation menu"
                >
                  <AnimatePresence mode="wait">
                    {open ? (
                      <m.div
                        key="close"
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <X className="h-6 w-6" />
                      </m.div>
                    ) : (
                      <m.div
                        key="menu"
                        initial={{ rotate: 90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: -90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Menu className="h-6 w-6" />
                      </m.div>
                    )}
                  </AnimatePresence>
                </m.button>
                <NavbarMobile isOpen={open} closeMenu={() => setOpen(false)} />
              </div>
            </div>
          </div>
        </div>
      </header>
    </LazyMotion>
  );
};
