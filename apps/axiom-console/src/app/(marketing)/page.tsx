import { TerminalBox } from '@/components/marketing/terminal-box';

const heroLogs = [
  { prefix: '[SYSTEM]', text: 'Edge Node 04-A: Active', prefixColor: 'text-primary-400' },
  { prefix: '[AUTH]', text: 'PASETO v4 token issued...', prefixColor: 'text-primary-400' },
  { prefix: '[AUDIT]', text: 'Event compacting (1,000 rows)...', prefixColor: 'text-indigo-500' },
];

export default function Home() {
  return (
    <main className="flex flex-col w-full">
      <TerminalBox lines={heroLogs} delayOffset={0.5} />
    </main>
  );
}
