'use client';

import { LazyMotion, domAnimation, m } from 'framer-motion';
import Image from 'next/image';

export const Hero = () => {
  return (
    <LazyMotion features={domAnimation}>
      <section className="relative min-h-[calc(100vh-80px)] w-full flex flex-col justify-center pt-12 pb-24 md:pt-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-primary-500/10 rounded-full blur-[120px] pointer-events-none z-0" />

        <div className="px-4 md:px-8 w-full relative z-10 flex justify-end ">
          <div className="w-full relative flex justify-center lg:justify-end mt-8 lg:mt-0 ">
            <m.div
              initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="relative "
            >
              <div className="relative w-fit">
                <Image
                  src="/marketing/Hero-sphere.png"
                  width={400}
                  height={400}
                  alt="Axiom Edge Sphere"
                  className="drop-shadow-[0_0_60px_rgba(99,102,241,0.2)]"
                />

                <m.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2, duration: 0.4 }}
                  className=" absolute bottom-8 right-0 lg:bottom-16 lg:right-4 flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#121214]/80 backdrop-blur-md border border-white/10 shadow-xl"
                >
                  <div className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-success shadow-[0_0_12px_rgba(34,197,94,0.9)]" />
                  </div>
                  <span className="font-bold text-sm text-foreground tracking-wide">
                    Edge Node: Active
                  </span>
                </m.div>
              </div>
              <div className="inline-block">
                <h1 className="text-[120px] font-bebas tracking-[-0.04em] leading-[0.9]">
                  ENGINEER THE UNSEEN
                </h1>

                <p className="w-180  font-jetbrains-mono">
                  The next era of digital infrastructure isn't just fast it's{' '}
                  <span className="text-primary-400 font-bold drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]">
                    autonomous
                  </span>{' '}
                  Deploy at the edge of what’s possible.
                </p>
              </div>
            </m.div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
};
