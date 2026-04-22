// src/components/marketing/terminal-box.tsx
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
      {/* Subtle Glow Border Effect */}
      <div className="absolute -inset-[1px] bg-gradient-to-b from-white/10 to-transparent rounded-xl blur-[2px] opacity-50 pointer-events-none" />

      <div className="relative bg-[#121214]/60 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-2xl">
        <div className="flex flex-col gap-4">
          {lines.map((line, idx) => (
            <m.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delayOffset + idx * 0.2, duration: 0.4 }}
              className="flex items-start gap-3 font-mono text-xs md:text-sm"
            >
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
              <p className="tracking-tight">
                <span className={`font-bold ${line.prefixColor || 'text-primary'}`}>
                  {line.prefix}
                </span>
                <span className="text-muted-foreground ml-2">{line.text}</span>
              </p>
            </m.div>
          ))}
        </div>
      </div>
    </div>
  );
};
