import { CodeWindow } from './terminal-box';

const GlassBox = ({
  card,
  terminal,
}: {
  card: { fileName: string; title: string; description: string };
  terminal: { fileName: string; code: string };
}) => {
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
        flex
        flex-col
        items-start
        gap-5
      "
    >
      <span className="text-primary font-jetbrains-mono text-[12px]">{card.fileName}</span>
      <h1 className=" font-bold text-foreground text-[32px] tracking-[-0.04em]">{card.title}</h1>
      <p className="w-80 lg:w-150 md:w-120 font-jetbrains-mono text-[12px] md:text-[14px] text-foreground-muted">
        {card.description}
      </p>
      <CodeWindow code={terminal.code} fileName={terminal.fileName} />
    </div>
  );
};

export const Features = () => {
  return (
    <div className="px-10 relative min-h-[calc(100vh-80px)] w-full">
      <GlassBox
        card={{
          description:
            'Shift authentication to the network perimeter. Powered by Cloudflare Workers, Axiom delivers sub-millisecond global resolution without the round-trip latency of traditional IDP clusters.',
          fileName: 'auth_service.ts',
          title: 'Edge-Native Resolution',
        }}
        terminal={{
          code: `
const payload = await c.get('services')
  .tokenService.verifyToken(token);

c.set('user', payload);
        `,
          fileName: 'auth_service.ts',
        }}
      />
    </div>
  );
};
