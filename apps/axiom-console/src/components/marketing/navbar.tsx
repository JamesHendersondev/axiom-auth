'use client';

import clsx from 'clsx';
import { ChevronDown, Menu } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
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
        <div className="justify-center flex-1 hidden md:flex">
          <NavbarDesktopTablet />
        </div>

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
