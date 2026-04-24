export const ControlPlane = () => {
  return (
    <section className="w-full min-h-screen flex flex-col items-center justify-center py-20 px-8 bg-background">
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-12">
        <div className="flex flex-col items-start text-left gap-4">
          <h2 className="font-bebas text-[110px] leading-[0.9] text-foreground tracking-tight">
            TOTAL ADMINISTRATIVE <br /> SOVEREIGNTY
          </h2>
          <p className="font-jetbrains-mono text-sm text-foreground-muted max-w-2xl">
            Manage multi-tenant hierarchies, enforce global bans, and rotate high-privilege
            management keys through a single, low-latency interface.
          </p>
        </div>

        <div className="w-full bg-zinc-900/40 rounded-3xl border border-white/10 overflow-hidden">
          <div className="bg-zinc-950 px-12 py-4 flex justify-between items-center border-b border-white/5">
            <div className="flex gap-2 opacity-50">
              <div className="w-1.5 h-1.5 rounded-md bg-white" />
              <div className="w-1.5 h-1.5 rounded-md bg-white" />
              <div className="w-1.5 h-1.5 rounded-md bg-white" />
            </div>
            <div className="text-primary text-xs font-jetbrains-mono">
              AXIOM_CONTROL_PLANE / v1.0.4
            </div>
          </div>

          <div className="px-12 py-3 flex flex-col items-center gap-2 bg-zinc-950/50">
            <div className="text-foreground text-xs font-jetbrains-mono tracking-widest text-center">
              [CRITICAL] HIGH-PRIVILEGE ACCESS ENABLED // ENCRYPTION: Ed25519_ACTIVE
            </div>
            <div className="w-full h-[2px] bg-red-500/50" />
          </div>

          <div className="flex flex-row min-h-150">
            <div className="flex flex-col w-64 p-12 gap-6 border-r border-white/10"></div>
            <div className="flex-1 p-8 flex flex-col"></div>
          </div>
        </div>
      </div>
    </section>
  );
};
