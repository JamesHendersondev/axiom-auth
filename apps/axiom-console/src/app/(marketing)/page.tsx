import { BackgroundLines } from '@/components/marketing/background-lines';
import { Hero } from '@/components/marketing/hero';

export default function Home() {
  return (
    <main className="flex flex-col w-full">
      <div className="relative">
        <BackgroundLines />
        <Hero />
      </div>
    </main>
  );
}
