// cspell:disable
'use client';

import { domAnimation, LazyMotion, m, type Variants } from 'framer-motion';
import { Box, Copy } from 'lucide-react';

const users = [
  {
    num: '1',
    id: '...882',
    email: 'sarah.c@axiom.com',
    uuid: '007c1f35-c007-42fc-9ccb-529643b763f9',
    role: 'ADMIN',
    roleColor: 'text-primary',
    status: 'BANNED',
    statusColor: 'text-red-500',
    dotColor: 'bg-red-500',
    lastSeen: '2m ago',
    active: false,
  },
  {
    num: '2',
    id: '...886',
    email: 'olivia.m@vertex.ai',
    uuid: 'a3091a76-0bc6-44c7-a8e1-3da099772ef4',
    role: 'ADMIN',
    roleColor: 'text-primary',
    status: 'ACTIVE',
    statusColor: 'text-green-500',
    dotColor: 'bg-green-500',
    lastSeen: '30s ago',
    active: true,
  },
  {
    num: '3',
    id: '...887',
    email: 'michael.t@corelabs.dev',
    uuid: 'aa325a82-9a01-4559-918a-a81a4cb7c1fd',
    role: 'USER',
    roleColor: 'text-zinc-400',
    status: 'BANNED',
    statusColor: 'text-red-500',
    dotColor: 'bg-red-500',
    lastSeen: '3d ago',
    active: false,
  },
  {
    num: '4',
    id: '...888',
    email: 'sophia.w@cloudsync.io',
    uuid: 'aef3875f-78f2-41e7-8aea-c45aa609f9cd',
    role: 'MODERATOR',
    roleColor: 'text-violet-300',
    status: 'ACTIVE',
    statusColor: 'text-green-500',
    dotColor: 'bg-green-500',
    lastSeen: '12m ago',
    active: false,
  },
  {
    num: '5',
    id: '...889',
    email: 'ethan.p@alphatech.com',
    uuid: '15635ebd-5edc-4fb8-ad2b-9ebe6c4681a8',
    role: 'USER',
    roleColor: 'text-zinc-400',
    status: 'SUSPENDED',
    statusColor: 'text-amber-500',
    dotColor: 'bg-amber-500',
    lastSeen: '2w ago',
    active: false,
  },
];

const navItems = [
  { label: '01. OVERVIEW', active: false },
  { label: '02. TENANTS', active: false },
  { label: '03. USERS', active: true },
  { label: '04. API_KEYS', active: false },
  { label: '05. AUDIT_LOGS', active: false },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.5,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const terminalLogs = [
  '14:02:11 - REVOKED SESSION usr_0x887',
  '14:01:55 - ROTATED MGMT_KEY_v2',
  '14:00:12 - TENANT_SYNC_COMPLETE',
];

export const ControlPlane = () => {
  return (
    <LazyMotion features={domAnimation}>
      <section className="relative w-full min-h-screen flex flex-col items-center justify-center py-12 md:py-20 px-4 md:px-8 bg-background overflow-x-hidden">
        <m.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: 'easeOut' }}
          className="absolute -top-40 left-1/2 -translate-x-1/2 w-full max-w-5xl h-125 bg-primary/15 rounded-full blur-[120px] pointer-events-none z-0"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col gap-8 md:gap-12 overflow-x-hidden">
          <div className="flex flex-col items-start text-left gap-4 w-full">
            <m.h2
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
              className="font-bebas text-3xl sm:text-5xl md:text-7xl lg:text-[100px] xl:text-[110px] leading-[0.9] text-foreground tracking-tight lg:whitespace-nowrap wrap-break-word w-full"
            >
              TOTAL ADMINISTRATIVE <br className="lg:hidden" /> SOVEREIGNTY
            </m.h2>
            <m.p
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15, duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
              className="font-jetbrains-mono text-[10px] md:text-xs lg:text-sm text-foreground-muted max-w-2xl"
            >
              Manage multi-tenant hierarchies, enforce global bans, and rotate high-privilege
              management keys through a single, low-latency interface.
            </m.p>
          </div>

          <m.div
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] as const }}
            className="w-full bg-zinc-900/40 dark:bg-zinc-300/5 backdrop-blur-2xl rounded-3xl border border-white/10 overflow-hidden shadow-2xl"
          >
            <div className="bg-zinc-950 px-4 md:px-12 py-4 flex justify-between items-center border-b border-white/5">
              <div className="flex gap-2 opacity-50">
                {[0, 1, 2].map((i) => (
                  <m.div
                    key={`dot-${i}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1 + i * 0.1 }}
                    className="w-1.5 h-1.5 rounded-md bg-white"
                  />
                ))}
              </div>
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="text-primary text-[10px] md:text-xs font-jetbrains-mono uppercase tracking-wider"
              >
                AXIOM_CONTROL_PLANE / v1.0.4
              </m.div>
            </div>

            <div className="px-4 md:px-12 py-3 flex flex-col items-center gap-2 bg-zinc-950/50">
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.4 }}
                className="text-foreground text-[8px] sm:text-[9px] md:text-xs font-jetbrains-mono tracking-widest text-center uppercase"
              >
                [CRITICAL] HIGH-PRIVILEGE ACCESS ENABLED {'//'} ENCRYPTION: Ed25519_ACTIVE
              </m.div>
              <m.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
                className="w-full h-0.5 bg-red-500/50 origin-left"
              />
            </div>

            <div className="flex flex-col lg:flex-row min-h-125 lg:min-h-150">
              <m.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="flex lg:flex-col lg:w-64 p-4 md:p-8 lg:p-12 gap-4 lg:gap-6 border-b lg:border-b-0 lg:border-r border-white/10 overflow-x-auto hide-scrollbar"
              >
                <div className="flex flex-row flex-wrap lg:flex-col gap-4 lg:gap-6 w-full justify-start">
                  {navItems.map((item) => (
                    <m.div
                      variants={itemVariants}
                      whileHover={{ x: 4, color: 'var(--color-primary)' }}
                      key={item.label}
                      className={`text-[12px] md:text-sm font-jetbrains-mono cursor-pointer transition-colors whitespace-nowrap ${
                        item.active ? 'text-primary' : 'text-foreground hover:text-foreground/80'
                      }`}
                    >
                      {item.label}
                    </m.div>
                  ))}
                </div>

                <div className="hidden lg:flex flex-col gap-1.5 mt-auto pt-8">
                  {terminalLogs.map((log) => (
                    <m.div
                      key={log}
                      variants={itemVariants}
                      className="text-zinc-500 text-[8px] font-inter uppercase tracking-tight"
                    >
                      {log}
                    </m.div>
                  ))}
                </div>
              </m.div>

              <div className="flex-1 p-4 md:p-8 flex flex-col w-full min-w-0 overflow-hidden">
                <div className="flex justify-end items-center gap-2 mb-8">
                  <Box className="w-4 h-4 text-foreground hidden sm:block shrink-0" />
                  <div className="text-foreground text-[9px] md:text-xs font-jetbrains-mono truncate min-w-0">
                    X-Axiom-Mgmt-Key: ax_mgmt_••••••••abcd
                  </div>
                  <m.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    className="p-1 hover:bg-white/10 rounded transition-colors cursor-pointer shrink-0"
                  >
                    <Copy className="w-4 h-4 text-foreground" />
                  </m.button>
                </div>

                <div className="grid grid-cols-[40px_1fr_70px] md:grid-cols-[32px_64px_1fr_100px_100px] lg:grid-cols-[48px_80px_1fr_100px_120px_80px] gap-2 md:gap-4 px-2 md:px-4 pb-4 w-full min-w-0">
                  <div className="hidden md:block text-zinc-400 text-sm font-medium text-center">
                    #
                  </div>
                  <div className="text-zinc-400 text-[10px] md:text-sm font-medium">ID</div>
                  <div className="text-zinc-400 text-[10px] md:text-sm font-medium truncate">
                    USER_IDENTITY
                  </div>
                  <div className="text-zinc-400 text-[10px] md:text-sm font-medium">ROLE</div>
                  <div className="hidden md:block text-zinc-400 text-sm font-medium">STATUS</div>
                  <div className="hidden lg:block text-zinc-400 text-sm font-medium">LAST_SEEN</div>
                </div>

                <m.div
                  variants={containerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="flex flex-col gap-2 md:gap-4 w-full min-w-0"
                >
                  {users.map((user) => (
                    <m.div
                      variants={itemVariants}
                      whileHover={{ y: -2, backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                      key={user.uuid}
                      className={`grid grid-cols-[40px_1fr_70px] md:grid-cols-[32px_64px_1fr_100px_100px] lg:grid-cols-[48px_80px_1fr_100px_120px_80px] gap-2 md:gap-4 py-3 md:py-4 px-2 md:px-4 items-center rounded-lg transition-colors w-full min-w-0 cursor-default ${
                        user.active
                          ? 'bg-primary/10 border-r-2 border-primary'
                          : 'bg-white/0 border-r-2 border-transparent'
                      }`}
                    >
                      <div className="hidden md:block text-zinc-400 text-sm text-center">
                        {user.num}
                      </div>
                      <div className="text-foreground text-[10px] md:text-sm truncate">
                        {user.id}
                      </div>
                      <div className="flex flex-col gap-1 min-w-0 pr-2 md:pr-4">
                        <div className="text-foreground text-[10px] md:text-sm truncate">
                          {user.email}
                        </div>
                        <div className="text-zinc-500 text-[7px] md:text-[9px] font-jetbrains-mono truncate">
                          {user.uuid}
                        </div>
                      </div>
                      <div className={`text-[10px] md:text-sm ${user.roleColor}`}>{user.role}</div>
                      <div className="hidden md:flex items-center gap-2">
                        <div className="relative flex items-center justify-center w-4 h-4 shrink-0">
                          <m.div
                            animate={{ opacity: [0.4, 0.8, 0.4] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className={`absolute inset-0 rounded-full blur-[2.25px] ${user.dotColor}`}
                          />
                          <div
                            className={`relative z-10 w-1.5 h-1.5 rounded-full ${user.dotColor}`}
                          />
                        </div>
                        <div className={`text-sm ${user.statusColor}`}>{user.status}</div>
                      </div>
                      <div className="hidden lg:block text-foreground text-sm">{user.lastSeen}</div>
                    </m.div>
                  ))}
                </m.div>
              </div>
            </div>
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
};
