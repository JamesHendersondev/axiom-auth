/** biome-ignore-all lint/security/noSecrets: it's not Secret */
'use client';

import { domAnimation, LazyMotion, m, type Variants } from 'framer-motion';
import { CodeWindow } from './terminal-box';

type GlassBoxItem = {
  cardName: string;
  cardTitle: string;
  cardDescription: string;
  terminalFileName: string;
  terminalCode: string;
};

type GlassBoxProps = {
  span: 'left' | 'right';
  data: GlassBoxItem[];
};

const cardsData: GlassBoxItem[] = [
  {
    cardName: 'Edge-Native Resolution',
    cardTitle: '01 / ARCHITECTURE',
    cardDescription:
      'Shift authentication to the network perimeter. Powered by Cloudflare Workers, Axiom delivers sub-millisecond global resolution without the round-trip latency of traditional IDP clusters.',
    terminalFileName: 'auth_service.ts',
    terminalCode:
      '\nconst payload = await c.get("services")\n  .tokenService.verifyToken(token);\nc.set("user", payload);\n',
  },
  {
    cardName: 'Autonomous M2M',
    cardTitle: '02 / AGENTS',
    cardDescription:
      'Provision high-entropy secrets for AI agents and microservices. Capability-based scoping ensures machine identities operate under strict least-privilege protocols.',
    terminalFileName: 'agent_protocol.ts',
    terminalCode:
      '\nconst accessToken = await services\n  .tokenService.signAgentToken(agentId, tenantId, scopes);\n',
  },
  {
    cardName: 'Columnar Auditing',
    cardTitle: '03 / COMPLIANCE',
    cardDescription:
      'Every event is immutable. Utilizing ClickHouse for high-velocity ingestion, Axiom provides real-time analytical visibility into every authentication flow across your entire distributed monorepo.',
    terminalFileName: 'audit_schema.sql',
    terminalCode:
      "\nCREATE TABLE IF NOT EXISTS audit_logs (\n  id UUID,\n  event String,\n  timestamp DateTime64(3, 'UTC')\n) ENGINE = MergeTree()\n",
  },
  {
    cardName: 'Radical Data Portability',
    cardTitle: '04 / SOVEREIGNTY',
    cardDescription:
      'Zero vendor lock-in by design. Execute full-tenant data exports including Argon2id password hashes via streaming JSONL. Your identity data remains yours, even if you leave.',
    terminalFileName: 'export_pipeline.ts',
    terminalCode:
      '\nasync exportTenantData(tenantId, destination) {\n  await pipeline(\n    Readable.from(this.getUsers(tenantId)),\n    this.createJsonTransformer(),\n    destination\n  );\n}\n',
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const GlassBox = ({ data, span }: GlassBoxProps) => {
  return (
    <m.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-100px' }}
      className="grid grid-cols-8 gap-4 w-full"
    >
      {data.map((item, index) => {
        const isFiveCol = index === 0 ? span === 'left' : span === 'right';
        const spanning = isFiveCol
          ? 'col-span-8 md:col-span-4 lg:col-span-5'
          : 'col-span-8 md:col-span-4 lg:col-span-3';

        return (
          <m.div
            key={item.terminalFileName}
            variants={cardVariants}
            whileHover={{
              y: -4,
              transition: { duration: 0.2 },
            }}
            className={`
              rounded-2xl md:rounded-3xl
              border border-border-subtle
              bg-background-secondary/50 dark:bg-white/2
              backdrop-blur-md
              shadow-sm dark:shadow-[inset_1px_1px_0px_0px_rgba(255,255,255,0.05)]
              p-6 md:p-8
              flex
              flex-col
              items-start
              gap-4 md:gap-5
              min-w-0
              relative
              group/card
              ${spanning}
            `}
          >
            <div className="absolute inset-0 rounded-2xl md:rounded-3xl bg-primary/5 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <span className="text-primary font-jetbrains-mono text-[10px] md:text-[12px] relative z-10">
              {item.cardName}
            </span>
            <h1 className="font-bold text-foreground text-2xl md:text-3xl lg:text-[32px] leading-tight tracking-[-0.04em] relative z-10">
              {item.cardTitle}
            </h1>
            <p className="font-jetbrains-mono text-[12px] md:text-[14px] text-foreground-muted max-w-full relative z-10">
              {item.cardDescription}
            </p>
            <div className="w-full mt-auto pt-2 relative z-10">
              <CodeWindow code={item.terminalCode} fileName={item.terminalFileName} />
            </div>
          </m.div>
        );
      })}
    </m.div>
  );
};

export const Features = () => {
  return (
    <LazyMotion features={domAnimation}>
      <div className="px-4 md:px-10 flex flex-col gap-4 relative min-h-screen w-full py-10">
        <GlassBox data={cardsData.slice(0, 2)} span="left" />
        <div className="grid grid-cols-8 gap-4 w-full items-center">
          <span className="col-span-4 text-center text-foreground-muted text-[12px]">
            LATENCY: 14MS
          </span>
          <span className="col-span-4 text-center text-foreground-muted text-[12px]">
            NODE_ID: 0xAF4
          </span>
        </div>
        <GlassBox data={cardsData.slice(2, 4)} span="right" />
      </div>
    </LazyMotion>
  );
};
