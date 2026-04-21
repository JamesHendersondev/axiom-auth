'use client';

import clsx from 'clsx';
import { AnimatePresence, easeOut, motion } from 'framer-motion';
import { ChevronDown, Menu } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { developers, features, ListItem } from './navbar.util';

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
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors duration-200"
      >
        {label}
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="h-4 w-4" />
        </motion.div>
      </button>

      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: easeOut }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-160 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-lg overflow-hidden z-50"
          >
            <div className="p-4 grid grid-cols-3 gap-2">
              {items.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.2, ease: easeOut }}
                >
                  <ListItem {...item} onClick={() => setIsOpen(false)} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const NavbarDesktopTablet = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: easeOut }}
      className="rounded-full border border-white/10 bg-[#0a0a0a] flex items-center justify-center px-8 py-2 shadow-lg"
    >
      <nav className="flex items-center gap-1">
        <DesktopDropdown label="Features" items={features} />
        <Link
          href="/pricing"
          className="px-3 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors duration-200"
        >
          Pricing
        </Link>
        <DesktopDropdown label="Developers" items={developers} />
        <Link
          href="/about"
          className="px-3 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors duration-200"
        >
          About
        </Link>
        <Link
          href="/contact"
          className="px-3 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors duration-200"
        >
          Contact
        </Link>
      </nav>
    </motion.div>
  );
};

const NavbarMobile = ({ isOpen }: { isOpen: boolean }) => {
  const [dropDownOpen, setDropDownOpen] = useState<{
    feature: boolean;
    developers: boolean;
  }>({
    feature: false,
    developers: false,
  });

  if (!isOpen) return null;

  return (
    <div
      className={clsx(
        'rounded-2xl border border-white/10 bg-white/5 flex items-start justify-center px-8 py-12 shadow-lg backdrop-blur-xl absolute top-10 right-0',
        dropDownOpen.developers || dropDownOpen.feature
          ? 'w-[calc(100vw-5rem)] h-[calc(100vh-8rem)]'
          : '',
      )}
    >
      {dropDownOpen.feature ? (
        <div className="flex h-full min-h-0 flex-col gap-10">
          <button
            type="button"
            className="flex items-center text-3xl font-bold cursor-pointer"
            onClick={() =>
              setDropDownOpen({
                feature: false,
                developers: false,
              })
            }
          >
            Feature <ChevronDown className="ml-2 h-8 w-8 rotate-180" />
          </button>

          <div className="flex-1 min-h-0 overflow-y-scroll [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="flex flex-col gap-10">
              {features.map((feature) => (
                <Link key={feature.href} className="flex flex-col" href={feature.href}>
                  <span className="font-bold">{feature.title}</span>
                  <span className="text-foreground-muted">{feature.description}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : dropDownOpen.developers ? (
        <div className="flex h-full min-h-0 flex-col gap-10">
          <button
            type="button"
            className="flex items-center text-3xl font-bold cursor-pointer"
            onClick={() =>
              setDropDownOpen({
                feature: false,
                developers: false,
              })
            }
          >
            Developer <ChevronDown className="ml-2 h-8 w-8 rotate-180" />
          </button>

          <div className="flex-1 min-h-0 overflow-y-scroll [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="flex flex-col gap-10">
              {developers.map((developer) => (
                <Link key={developer.href} className="flex flex-col" href={developer.href}>
                  <span className="font-bold">{developer.title}</span>
                  <span className="text-foreground-muted">{developer.description}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          <button
            type="button"
            className="flex items-center cursor-pointer"
            onClick={() =>
              setDropDownOpen({
                feature: true,
                developers: false,
              })
            }
          >
            Features <ChevronDown />
          </button>

          <Link href="/pricing">Pricing</Link>

          <button
            type="button"
            className="flex items-center cursor-pointer"
            onClick={() =>
              setDropDownOpen({
                feature: false,
                developers: true,
              })
            }
          >
            Developers <ChevronDown />
          </button>

          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
      )}
    </div>
  );
};

export const Navbar = () => {
  const [open, setOpen] = useState<boolean>(false);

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

        {/* Center Nav Links */}
        {/* desktop And Tablet */}
        <div className="justify-center flex-1 hidden md:flex"></div>

        <div className="block md:hidden" />

        {/* Mobile */}
        <div className="relative flex justify-end flex-1 md:hidden">
          <Menu
            onClick={() => {
              setOpen(!open);
            }}
            className="cursor-pointer"
          />
          <NavbarMobile isOpen={open} />
        </div>
        <div className="hidden md:block" />
      </div>
    </header>
  );
};
