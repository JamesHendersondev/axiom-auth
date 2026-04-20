'use client';

import { ChevronDown, Menu } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type * as React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { cn } from '@/lib/utils';
import { developers, features, ListItem } from './navbar.util';

const NavbarDesktopTablet = () => {
  return (
    <div className="rounded-full border border-white/10 bg-white/5 flex items-center justify-center px-8 py-2 shadow-lg backdrop-blur-xl">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem className="hidden md:flex">
            <NavigationMenuTrigger>Features</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-100 gap-2 md:w-125 md:grid-cols-2 lg:w-150 px-4 py-4">
                {features.map((component) => (
                  <ListItem key={component.title} title={component.title} href={component.href}>
                    {component.description}
                  </ListItem>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
              <Link href="/pricing">Pricing</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>

          <NavigationMenuItem className="hidden md:flex">
            <NavigationMenuTrigger>Developers</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-100 gap-2 md:w-125 md:grid-cols-2 lg:w-150 px-4 py-4">
                {developers.map((component) => (
                  <ListItem key={component.title} title={component.title} href={component.href}>
                    {component.description}
                  </ListItem>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
              <Link href="/about">About</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
              <Link href="/contact">Contact</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
};

const NavbarMobile = ({ isOpen }: { isOpen: boolean }) => {
  if (!isOpen) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center px-8 py-8 shadow-lg backdrop-blur-xl absolute top-10 right-0">
      <div className="flex gap-10 flex-col">
        <div className="flex">
          Features <ChevronDown />
        </div>

        <Link href="/pricing">Pricing</Link>

        <div className="flex">
          Developers <ChevronDown />
        </div>

        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
      </div>
    </div>
  );
};

export const Navbar = () => {
  const [open, setOpen] = useState(false);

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
