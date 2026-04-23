import { BackgroundLines } from '@/components/marketing/background-lines';
import { Features } from '@/components/marketing/features';
// import { Hero } from '@/components/marketing/hero';

export default function Home() {
  return (
    <main className="flex flex-col w-full">
      <div className="relative">
        <BackgroundLines />
        {/* <Hero /> */}
        <Features />
      </div>
    </main>
  );
}
