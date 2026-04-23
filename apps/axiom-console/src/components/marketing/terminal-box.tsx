'use client';

import { m } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

export interface TerminalLineProps {
  prefix: string;
  prefixColor?: string;
  text: string;
}

interface TerminalBoxProps {
  lines: TerminalLineProps[];
  delayOffset?: number;
}

export const TerminalBox = ({ lines, delayOffset = 0 }: TerminalBoxProps) => {
  return (
    <div className="relative w-full max-w-lg group">
      <div className="absolute -inset-px bg-linear-to-b from-primary/20 to-transparent rounded-xl blur-[2px] opacity-50 pointer-events-none" />

      <div className="relative bg-background/60 backdrop-blur-xl border border-border rounded-xl p-5 shadow-2xl">
        <div className="flex flex-col gap-4">
          {lines.map((line, idx) => (
            <m.div
              key={`${line.prefix}-${line.text}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delayOffset + idx * 0.2, duration: 0.4 }}
              className="flex items-start gap-3 font-mono text-xs md:text-sm"
            >
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
              <div className="tracking-tight flex flex-wrap items-center">
                <span className={`font-bold ${line.prefixColor || 'text-primary'}`}>
                  {line.prefix}
                </span>
                <span className="text-muted-foreground ml-2">{line.text}</span>
              </div>
            </m.div>
          ))}
        </div>
      </div>
    </div>
  );
};
