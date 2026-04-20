import Link from 'next/link';
import { NavigationMenuLink } from '../ui/navigation-menu';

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

const ListItem = ({
  title,
  children,
  href,
  ...props
}: React.ComponentPropsWithoutRef<'li'> & { href: string }) => {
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
};

export { developers, features, ListItem };
