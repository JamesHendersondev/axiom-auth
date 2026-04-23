import { BackgroundLines } from '@/components/marketing/background-lines';
import { Hero } from '@/components/marketing/hero';

export default function Home() {
  return (
    <main className="flex flex-col w-full">
      <div className="relative">
        <BackgroundLines />
        <Hero />
        <div className="bg-cyan-50 h-100 w-full opacity-20" />
      </div>

      <div className="bg-black h-100 w-full" />
      <div className="bg-cyan-50 h-100 w-full opacity-20" />
    </main>
  );
}
