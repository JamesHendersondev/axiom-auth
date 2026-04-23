/** biome-ignore-all lint/security/noSecrets: it's not Secret */
import { CodeWindow } from './terminal-box';

type GlassBoxItem = {
  cardName: string;
  cardTitle: string;
  cardDescription: string;
  terminalFileName: string;
  terminalCode: string;
};

type GlassBoxProps = {
  span: 'left' | 'right';
  data: GlassBoxItem[];
};

const cardsData = [
  {
    cardName: 'Edge-Native Resolution',
    cardTitle: '01 / ARCHITECTURE',
    cardDescription:
      'Shift authentication to the network perimeter. Powered by Cloudflare Workers, Axiom delivers sub-millisecond global resolution without the round-trip latency of traditional IDP clusters.',
    terminalFileName: 'auth_service.ts',
    terminalCode:
      '\nconst payload = await c.get("services")\n  .tokenService.verifyToken(token);\nc.set("user", payload);\n',
  },
  {
    cardName: 'Autonomous M2M',
    cardTitle: '02 / AGENTS',
    cardDescription:
      'Provision high-entropy secrets for AI agents and microservices. Capability-based scoping ensures machine identities operate under strict least-privilege protocols.',
    terminalFileName: 'agent_protocol.ts',
    terminalCode:
      '\nconst accessToken = await services\n  .tokenService.signAgentToken(agentId, tenantId, scopes);\n',
  },
];

const GlassBox = ({ data, span }: GlassBoxProps) => {
  return (
    <div className="grid grid-cols-8 gap-4 w-full">
      {data.map((item, index) => {
        const isFiveCol = index === 0 ? span === 'left' : span === 'right';
        const spanning = isFiveCol ? 'col-span-5' : 'col-span-3';

        return (
          <div
            key={item.terminalFileName}
            className={`
              rounded-3xl
              border border-white/10
              backdrop-blur-sm
              shadow-[inset_1px_1px_0px_0px_rgba(255,255,255,0.16),inset_1px_-1px_0px_0px_rgba(255,255,255,0.32)]
              p-8
              flex
              flex-col
              items-start
              gap-5
              min-w-0
              ${spanning}
            `}
          >
            <span className="text-primary font-jetbrains-mono text-[12px]">{item.cardName}</span>
            <h1 className="font-bold text-foreground text-[32px] tracking-[-0.04em]">
              {item.cardTitle}
            </h1>
            <p className="font-jetbrains-mono text-[12px] md:text-[14px] text-foreground-muted max-w-full">
              {item.cardDescription}
            </p>
            <div className="w-full mt-auto">
              <CodeWindow code={item.terminalCode} fileName={item.terminalFileName} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const cardRowOne = cardsData.slice(0, 2);
const cardRowtwo = cardsData.slice(2, 3);

export const Features = () => {
  return (
    <div className="px-10 flex flex-col gap-4 relative min-h-screen w-full">
      <GlassBox data={cardRowOne} span="left" />
      <GlassBox data={cardRowtwo} span="left" />
    </div>
  );
};
