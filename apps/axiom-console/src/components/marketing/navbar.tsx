'use client';

import { ChevronDown, Menu } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type * as React from 'react';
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

const features: { title: string; href: string; description: string }[] = [
  {
    title: 'Edge Authentication',
    href: '/features/edge-authentication',
    description: 'Zero-latency login powered by Cloudflare Workers.',
  },
  {
    title: 'Multi-Factor Auth (MFA)',
    href: '/features/multi-factor-auth',
    description: 'Secure TOTP and backup code protection.',
  },
  {
    title: 'B2B Multi-tenancy',
    href: '/features/b2b-multi-tenancy',
    description: 'Manage complex organization hierarchies.',
  },
  {
    title: 'Machine-to-Machine',
    href: '/features/machine-to-machine',
    description: 'Dedicated auth flows for AI agents.',
  },
  {
    title: 'Audit & Compliance',
    href: '/features/audit-compliance',
    description: 'High-velocity event logging via ClickHouse.',
  },
  {
    title: 'Radical Portability',
    href: '/features/radical-portability',
    description: 'Zero vendor lock-in with JSONL exports.',
  },
];

const developers: { title: string; href: string; description: string }[] = [
  {
    title: 'Documentation',
    href: '/developers/documentation',
    description: 'The complete guide to integrating Axiom.',
  },
  {
    title: 'API Reference',
    href: '/developers/api-reference',
    description: 'Explore our REST and gRPC endpoints.',
  },
  {
    title: 'Node.js SDK',
    href: '/developers/nodejs-sdk',
    description: 'Official library for Express, Fastify, and NestJS.',
  },
  {
    title: 'System Status',
    href: '/developers/system-status',
    description: 'Real-time monitoring of our global Edge.',
  },
  {
    title: 'Open Source',
    href: '/developers/open-source',
    description: 'Check out our core packages on GitHub.',
  },
];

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

export const Navbar = () => {
  function handleClick() {
    alert('Button clicked');
  }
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
        <div className="justify-center flex-1 hidden md:flex">
          <NavbarDesktopTablet />
          {/* Right Spacer */}
        </div>

        <div className="block md:hidden" />

        {/* Mobile */}
        <div className="flex justify-end flex-1 md:hidden">
          <Menu onClick={handleClick} className="cursor-pointer" />
        </div>
        <div className="hidden md:block" />
      </div>
    </header>
  );
};

function ListItem({
  title,
  children,
  href,
  ...props
}: React.ComponentPropsWithoutRef<'li'> & { href: string }) {
  return (
    <li {...props}>
      <NavigationMenuLink asChild>
        <Link
          href={href}
          className="
            block select-none rounded-xl p-3 no-underline outline-none
            transition-colors
            hover:bg-background-secondary
            focus:bg-background
          "
        >
          <div className="flex flex-col gap-1 text-sm">
            <div className="leading-none font-medium">{title}</div>
            <div className="line-clamp-2 text-muted-foreground">{children}</div>
          </div>
        </Link>
      </NavigationMenuLink>
    </li>
  );
}
