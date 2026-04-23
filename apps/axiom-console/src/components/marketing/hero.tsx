'use client';

import { domAnimation, LazyMotion, m } from 'framer-motion';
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
      <section className="relative min-h-[calc(100vh-80px)] w-full flex flex-col justify-center overflow-x-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-primary-500/10 rounded-full blur-[120px] pointer-events-none z-0 " />

        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-8 bg-primary-500 pointer-events-none -z-1 opacity-20" />

        <div className="px-4 md:px-12 w-full relative z-10 flex justify-end ">
          <div className="w-full relative flex justify-center md:justify-end mt-8 lg:mt-0 ">
            <m.div
              initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="relative flex flex-col items-end"
            >
              <div className="relative w-fit mr-10 z-10">
                <div className="relative w-70 h-70 md:w-80 md:h-80 lg:w-100 lg:h-100">
                  <Image
                    src="/marketing/Hero-sphere.png"
                    alt="Axiom Edge Sphere"
                    fill
                    priority
                    fetchPriority="high"
                    loading="eager"
                    quality={90}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="
    drop-shadow-[0_0_60px_rgba(99,102,241,0.2)]
    shadow-[0px_7px_15px_0px_rgba(0,0,0,0.34),
            0px_27px_27px_0px_rgba(0,0,0,0.30),
            0px_60px_36px_0px_rgba(0,0,0,0.18),
            0px_106px_42px_0px_rgba(0,0,0,0.05),
            0px_166px_46px_0px_rgba(0,0,0,0.01)]
  "
                  />
                </div>

                <m.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2, duration: 0.4 }}
                  className=" absolute bottom-16 -right-3 md:bottom-24 md:right-4 flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#121214]/80 backdrop-blur-md border border-white/10 shadow-xl"
                >
                  <div className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-success shadow-[0_0_12px_rgba(34,197,94,0.9)]" />
                  </div>
                  <span className="font-bold text-sm text-white tracking-wide">
                    Edge Node: Active
                  </span>
                </m.div>
              </div>
              <div className="relative -mt-10 md:-mt-20 z-20">
                <div className="inline-block">
                  <h1 className="text-[60px] text-center lg:text-[100px] md:text-[80px] font-bebas tracking-[-0.04em] leading-[0.9]">
                    ENGINEER THE UNSEEN
                  </h1>

                  <p className="w-80 lg:w-150 md:w-120 font-jetbrains-mono text-[12px] lg:text-[16px] md:text-[14px] text-foreground-muted">
                    The next era of digital infrastructure isn't just fast it's{' '}
                    <span className="text-primary-400 font-bold drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]">
                      autonomous
                    </span>{' '}
                    Deploy at the edge of what’s possible.
                  </p>
                </div>
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
                  className="mt-10 w-full"
                >
                  <TerminalBox lines={heroLogs} delayOffset={0.5} />
                </m.div>
              </div>
            </m.div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
};
