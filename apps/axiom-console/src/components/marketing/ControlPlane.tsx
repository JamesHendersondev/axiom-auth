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
      </div>
    </section>
  );
};
