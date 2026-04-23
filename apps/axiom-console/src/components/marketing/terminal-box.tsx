/** biome-ignore-all lint/suspicious/noArrayIndexKey: Static code display */
'use client';

import { m } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { highlightCode } from '@/lib/highlight';

interface Token {
  content: string;
  color?: string;
}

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
              transition={{
                delay: delayOffset + idx * 0.15,
                duration: 0.4,
                ease: [0.23, 1, 0.32, 1],
              }}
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

export const CodeWindow = ({ fileName, code }: { fileName: string; code: string }) => {
  const [highlightedTokens, setHighlightedTokens] = useState<Token[][] | null>(null);

  const codeLines = code.trimEnd().split('\n');
  const displayLines = [...codeLines, ''];

  useEffect(() => {
    let isMounted = true;
    async function highlight() {
      const result = await highlightCode(code);
      if (isMounted && result) {
        setHighlightedTokens(result as unknown as Token[][]);
      }
    }
    highlight();
    return () => {
      isMounted = false;
    };
  }, [code]);

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="w-full bg-black/40 rounded-lg shadow-[inset_0px_4px_12px_0px_rgba(0,0,0,0.60)] outline outline-white/20 flex flex-col overflow-hidden group/window"
    >
      <div className="px-4 py-2 bg-neutral-900/80 backdrop-blur-md rounded-t-lg flex justify-between items-center shrink-0 border-b border-white/5">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 bg-red-500/20 rounded-full border border-red-500/40" />
          <div className="w-2.5 h-2.5 bg-amber-500/20 rounded-full border border-amber-500/40" />
          <div className="w-2.5 h-2.5 bg-emerald-500/20 rounded-full border border-emerald-500/40" />
        </div>
        <div className="text-primary/70 font-jetbrains-mono text-[10px] uppercase tracking-widest">
          {fileName}
        </div>
      </div>

      <div className="flex flex-col px-4 py-4 text-[13px] leading-6 font-jetbrains-mono relative">
        {/* Subtle background glow that follows the code */}
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/window:opacity-100 transition-opacity duration-700 pointer-events-none" />

        {displayLines.map((_, lineIndex) => {
          const tokens = highlightedTokens?.[lineIndex] ?? [];
          return (
            <m.div
              key={`line-row-${lineIndex}`}
              initial={{ opacity: 0, x: -4 }}
              animate={highlightedTokens ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: lineIndex * 0.04, duration: 0.3 }}
              className="flex gap-4 w-full relative z-10"
            >
              <div className="text-zinc-600 select-none text-right w-6 shrink-0 border-r border-zinc-800/50 pr-3 tabular-nums">
                {lineIndex + 1}
              </div>
              <div className="flex-1 whitespace-pre-wrap break-all pl-1">
                {tokens.length > 0 ? (
                  tokens.map((token, tokenIndex) => (
                    <span
                      key={`t-${lineIndex}-${tokenIndex}`}
                      style={{ color: token.color ?? undefined }}
                      className="transition-colors duration-300"
                    >
                      {token.content}
                    </span>
                  ))
                ) : highlightedTokens ? (
                  '\u00A0'
                ) : (
                  <div className="h-4 w-2/3 bg-white/5 animate-pulse rounded-sm" />
                )}
              </div>
            </m.div>
          );
        })}
      </div>
    </m.div>
  );
};
