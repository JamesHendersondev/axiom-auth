'use client';

import { domAnimation, LazyMotion, m } from 'framer-motion';

export const BackgroundLines = () => {
  return (
    <LazyMotion features={domAnimation}>
      <div className="absolute inset-0 z-0 pointer-events-none -top-25 left-0 overflow-hidden">
        <m.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 0.2, scaleX: 1 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-8 bg-primary-500 pointer-events-none"
        />

        {/* line */}
        <m.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, delay: 0.1, ease: 'circOut' }}
          className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[10%] md:left-[13%] origin-top"
        />

        {/* dot */}
        <m.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.5 }}
          transition={{ duration: 0.5, delay: 0.8, ease: 'backOut' }}
          className="absolute top-50 w-2 h-2 rounded-full bg-primary left-[calc(10%-4px)] md:left-[calc(13%-4px)]"
        />
        <m.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.5 }}
          transition={{ duration: 0.5, delay: 1.0, ease: 'backOut' }}
          className="absolute top-150 w-2 h-2 rounded-full bg-primary left-[calc(10%-4px)] md:left-[calc(13%-4px)]"
        />

        {/* line */}
        <m.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, delay: 0.2, ease: 'circOut' }}
          className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[25%] md:left-[19%] origin-top"
        />

        {/* line */}
        <m.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, delay: 0.3, ease: 'circOut' }}
          className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[45%] md:left-[30%] origin-top"
        />

        {/* square */}
        <m.div
          initial={{ scale: 0, opacity: 0, rotate: 0 }}
          animate={{ scale: 1, opacity: 0.5, rotate: 45 }}
          transition={{ duration: 0.6, delay: 0.9, ease: 'backOut' }}
          className="absolute top-75 w-2 h-2 bg-primary left-[calc(45%-4px)] md:left-[calc(30%-4px)]"
        />
        <m.div
          initial={{ scale: 0, opacity: 0, rotate: 0 }}
          animate={{ scale: 1, opacity: 0.5, rotate: 45 }}
          transition={{ duration: 0.6, delay: 1.1, ease: 'backOut' }}
          className="absolute top-20 w-2 h-2 bg-primary left-[calc(45%-4px)] md:left-[calc(30%-4px)]"
        />

        {/* line */}
        <m.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, delay: 0.4, ease: 'circOut' }}
          className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[55%] md:left-[33%] origin-top"
        />

        {/* line */}
        <m.div
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: [0.3, 0.7, 0.3] }}
          transition={{
            scaleY: { duration: 1.4, delay: 0.5, ease: 'circOut' },
            opacity: {
              duration: 4,
              delay: 1.9,
              repeat: Number.POSITIVE_INFINITY,
              ease: 'easeInOut',
            },
          }}
          className="absolute top-0 bottom-0 w-1 bg-primary left-[80%] md:left-[42%] origin-top"
        />

        {/* square */}
        <m.div
          initial={{ scale: 0, opacity: 0, rotate: 0 }}
          animate={{ scale: 1, opacity: 0.5, rotate: 45 }}
          transition={{ duration: 0.6, delay: 1.2, ease: 'backOut' }}
          className="absolute top-200 w-2 h-2 bg-primary left-[calc(80%-2px)] md:left-[calc(42%-2px)]"
        />
      </div>
    </LazyMotion>
  );
};
