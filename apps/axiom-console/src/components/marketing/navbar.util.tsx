import Link from 'next/link';

const features = [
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

const developers = [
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

interface ListItemProps {
  title: string;
  href: string;
  description: string;
  onClick?: () => void;
}

const ListItem = ({ title, href, description, onClick }: ListItemProps) => {
  return (
    <Link
      href={href}
      onClick={onClick}
      prefetch={false}
      className="block select-none rounded-lg p-3 no-underline outline-none transition-colors hover:bg-muted focus:bg-muted group h-full border border-transparent hover:border-border"
    >
      <div className="flex flex-col gap-1">
        <div className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
          {title}
        </div>
        <div className="text-xs text-muted-foreground line-clamp-2">{description}</div>
      </div>
    </Link>
  );
};

export { developers, features, ListItem };
