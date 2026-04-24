/** biome-ignore-all lint/security/noSecrets: it's not Secret */
/** biome-ignore-all lint/suspicious/noExplicitAny: tokens are complex objects from shiki */
/** biome-ignore-all lint/suspicious/noArrayIndexKey: static code display */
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

      <div className="relative bg-background-secondary/60 dark:bg-background/60 backdrop-blur-xl border border-border-subtle rounded-xl p-5 shadow-2xl">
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

export const CodeWindow = ({ fileName, code }: { fileName: string; code: string }) => {
  const [highlightedTokens, setHighlightedTokens] = useState<Token[][] | null>(null);

  const trimmedCode = code.trim();
  const displayLines = trimmedCode.split('\n');

  useEffect(() => {
    let isMounted = true;
    async function highlight() {
      try {
        const result = await highlightCode(trimmedCode);
        if (isMounted && result) {
          const tokens = Array.isArray(result) ? result : (result as { tokens: Token[][] }).tokens;
          setHighlightedTokens(tokens as Token[][]);
        }
      } catch {
        // Silent fail
      }
    }
    highlight();
    return () => {
      isMounted = false;
    };
  }, [trimmedCode]);

  return (
    <div className="w-full bg-[#0d1117] rounded-lg shadow-xl border border-border-strong/50 flex flex-col overflow-hidden">
      <div className="px-4 py-2 bg-[#161b22] border-b border-white/5 flex justify-between items-center shrink-0">
        <div className="flex gap-2 opacity-40">
          <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
        </div>
        <div className="text-primary-300 font-jetbrains-mono text-[10px] uppercase tracking-wider opacity-80">
          {fileName}
        </div>
      </div>
      <div className="flex flex-col px-4 py-3 text-xs leading-5 font-jetbrains-mono">
        {displayLines.map((_, lineIndex) => {
          const tokens = highlightedTokens?.[lineIndex] ?? [];
          return (
            <div key={`line-row-${lineIndex}`} className="flex gap-4 w-full">
              <div className="text-zinc-600 select-none text-right w-6 shrink-0 border-r border-white/5 pr-3">
                {lineIndex + 1}
              </div>
              <div className="flex-1 whitespace-pre-wrap break-all">
                {tokens.length > 0
                  ? tokens.map((token, tokenIndex) => (
                      <span
                        key={`t-${lineIndex}-${tokenIndex}`}
                        style={{ color: token.color ?? undefined }}
                      >
                        {token.content}
                      </span>
                    ))
                  : '\u00A0'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
