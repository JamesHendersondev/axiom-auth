// src/components/marketing/background-lines.tsx
export const BackgroundLines = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden max-w-[1440px] mx-auto">
      {/*
        Lines clustered on the left side for desktop with irregular gaps.
        On mobile, they spread out slightly more to cover the smaller viewport.
      */}

      {/* Line 1 */}
      <div className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[10%] md:left-[13%]" />

      {/* Line 2 (Medium Gap) */}
      <div className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[25%] md:left-[19%]" />

      {/* Line 3 (Large Gap) */}
      <div className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[45%] md:left-[30%]" />

      {/* Line 4 (Very Narrow Gap) */}
      <div className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[55%] md:left-[33%]" />

      {/* Line 5 (Medium Gap) */}
      <div className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[80%] md:left-[42%]" />
    </div>
  );
};
