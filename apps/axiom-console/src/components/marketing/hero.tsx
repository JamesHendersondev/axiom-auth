'use client';

import { LazyMotion, domAnimation, m } from 'framer-motion';
import Image from 'next/image';
import { TerminalBox } from './terminal-box';

const heroLogs = [
  { prefix: '[SYSTEM]', text: 'Edge Node 04-A: Active', prefixColor: 'text-primary-400' },
  { prefix: '[AUTH]', text: 'PASETO v4 token issued...', prefixColor: 'text-primary-400' },
  { prefix: '[AUDIT]', text: 'Event compacting (1,000 rows)...', prefixColor: 'text-indigo-500' },
];

export const Hero = () => {
  return (
    <LazyMotion features={domAnimation}>
      <section className="relative min-h-[calc(100vh-80px)] w-full flex flex-col justify-center pt-12 pb-24 md:pt-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-primary-500/10 rounded-full blur-[120px] pointer-events-none z-0" />

        <div className="max-w-7xl  mx-auto px-4 md:px-8 w-full relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center"></div>
      </section>
    </LazyMotion>
  );
};
