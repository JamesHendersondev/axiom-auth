export const BackgroundLines = () => {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none -top-25 left-0">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-8 bg-primary-500 pointer-events-none opacity-20" />

      {/* line */}
      <div className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[10%] md:left-[13%]" />

      {/* dot */}
      <div className="absolute top-50 bottom-0 w-2 h-2 rounded-full bg-primary opacity-[0.5] dark:opacity-[0.5] left-[calc(10%-4px)] md:left-[calc(13%-4px)]" />
      <div className="absolute top-150 bottom-0 w-2 h-2 rounded-full bg-primary opacity-[0.5] dark:opacity-[0.5] left-[calc(10%-4px)] md:left-[calc(13%-4px)]" />

      {/* line */}
      <div className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[25%] md:left-[19%]" />

      {/* line */}
      <div className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[45%] md:left-[30%]" />

      {/* square */}
      <div className="absolute top-75 bottom-0 w-2 h-2 bg-primary opacity-[0.5] dark:opacity-[0.5] left-[calc(45%-4px)] md:left-[calc(30%-4px)] rotate-45" />
      <div className="absolute top-20 bottom-0 w-2 h-2 bg-primary opacity-[0.5] dark:opacity-[0.5] left-[calc(45%-4px)] md:left-[calc(30%-4px)] rotate-45" />

      {/* line */}
      <div className="absolute top-0 bottom-0 w-px bg-foreground opacity-[0.04] dark:opacity-[0.08] left-[55%] md:left-[33%]" />

      {/* line */}
      <div className="absolute top-0 bottom-0 w-1 bg-primary opacity-[0.5] dark:opacity-[0.5] left-[80%] md:left-[42%]" />

      {/* square */}
      <div className="absolute top-200 bottom-0 w-2 h-2 bg-primary opacity-[0.5] dark:opacity-[0.5] left-[calc(80%-2px)] md:left-[calc(42%-2px)] rotate-45" />
    </div>
  );
};
