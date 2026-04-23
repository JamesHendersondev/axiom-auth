const GlassBox = () => {
  return (
    <div
      className="
        w-fit
        h-fit
        rounded-3xl
        border-white/0
        backdrop-blur-sm
        shadow-[inset_1px_1px_0px_0px_rgba(255,255,255,0.16),inset_1px_-1px_0px_0px_rgba(255,255,255,0.32)]
        p-12
      "
    >
      <span className="text-primary font-jetbrains-mono text-[12px]">01 / ARCHITECTURE</span>
      <h1 className=" font-bold text-foreground text-[32px] tracking-[-0.04em]">
        Edge-Native Resolution
      </h1>
      <p className="w-80 lg:w-150 md:w-120 font-jetbrains-mono text-[12px] lg:text-[16px] md:text-[14px] text-foreground-muted">
        Shift authentication to the network perimeter. Powered by Cloudflare Workers, Axiom delivers
        sub-millisecond global resolution without the round-trip latency of traditional IDP
        clusters.
      </p>
    </div>
  );
};

export const Features = () => {
  return (
    <div className="mx-10 relative min-h-[calc(100vh-80px)] w-full">
      <GlassBox />
    </div>
  );
};
